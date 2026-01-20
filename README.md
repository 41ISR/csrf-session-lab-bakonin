## Техническое задание для студентов

### Проект: То самое

Вам дан мокап приложения, который вы должны переписать на React. В папке mockup лежит готовый проект, который можно пощупать (поднять через `npx live-server`) и в папке jsx лежит готовая верстка под React. Ваша задача разбить его на компоненты и написать логику.

**Работать можно над одним проектом вдвоем, для удобства и скорости советую использовать экстеншн [Live-Share](https://visualstudio.microsoft.com/services/live-share/) (позволяет работать "в два курсора" с двух компов над одним проектом по типу Google Docs)**

### 🔧 Общие требования

1. **Стек**:
    - Бэкенд: Node.js + Express + SQLite
    - Фронтенд: React + Zustand + Vite

2. **Архитектура**:
    - Чёткое разделение на экраны и компоненты (см. ниже).
    - Бизнес-логика игры **только на бэкенде**.

3. **Безопасность**:
    - Авторизация через **сессии + куки**
    - POST-запрос спина должен включать **CSRF-токен**.

---

### 🖥️ Экраны приложения

| Экран           | Описание                     | Требования                                                                                                               |
| --------------- | ---------------------------- | ------------------------------------------------------------------------------------------------------------------------ |
| **Регистрация** | Отдельная страница `/signup` | Валидация пароля, email; защита от дубликатов имён                                                                       |
| **Вход**        | Отдельная страница `/login`  | Проверка учётных данных; установка сессии                                                                                |
| **Слот-машина** | Главный экран `/game`        | Доступен **только авторизованным**. Отображает баланс, позволяет делать ставки и крутить. Анимация вращения обязательна. |
| **Лидерборд**   | Страница `/leaderboard`      | Доступен **только авторизованным**. Показывает топ-10 игроков по баллам.                                                 |
| **Выход**       | Отдельная страница `/logout` | Выход через скидывание куки бэком                                                                                        |

> 💡 Навигация между экранами — через React Router (`react-router-dom`).

### ⚙️Требования к компонентам

- Header
- PayoutTable
- SlotMachine
- Reel
- Player (на экране Leaderboard)
- Button реюзабельные (для кнопок в Header и формах логина/регистрации)
- Input реюзабельные (для форм логина/регистрации)

---

### ⚙️ Функциональные требования

#### 1. **Авторизация**

- При успешной регистрации/входе сервер устанавливает **HttpOnly-куку сессии**.
- На всех защищённых страницах (например, `/`) фронтенд должен проверять наличие сессии (через GET `/auth/check` например).
- CSRF-токен генерируется на бэкенде и передаётся фронтенду через отдельный эндпоинт (`GET /csrf-token`). Он **обязателен** в теле спин запроса.

#### 2. **Слот-машина**

- Игрок может выбрать ставку: **10, 50 или 100 баллов**.
- При нажатии «КРУТИТЬ»:
    - Фронтенд отправляет POST-запрос на `/spin` с:
        ```json
        { "bet": 50, "csrfToken": "..." }
        ```
    - Сервер **полностью определяет исход** (см. шаблон ниже).
    - Фронтенд **воспроизводит анимацию вращения (~1 сек)**, затем отображает **точно тот результат, что прислал сервер**.
- Баланс обновляется **только на основе ответа сервера**.

#### 3. **Лидерборд**

- GET `/api/leaderboard` — возвращает массив `{ username, balance }`, отсортированный по убыванию.

## Шаблоны

### Реюзабельная кнопка

```jsx
const Button = ({ children, onClick, className, ...rest }) => {
    const combinedClassName = `основной-класс-кнопки ${className || ''}` // добавляем свой класс к существующему

    return (
        <button onClick={onClick} className={combinedClassName} {...rest}>
            {children}
        </button>
    )
}
```

### Реюзабельный Input

```jsx
const Input: React.FC<InputProps> = ({ value, onChange, className, ...rest }) => {
  const combinedClassName = `основной-класс-поля ${className || ""}`;
  return <input value={value} onChange={onChange} className={combinedClassName} {...rest} />;
};
```

### 🛠️Шаблон эндпоинта `/api/spin`

**Вводные данные**

```jsx
// Таблица выплат: комбинация → множитель
const PAYOUTS = {
    '💯💯💯': 100,
    '🎓🎓🎓': 50,
    '🔥🔥🔥': 25,
    '🧠🧠🧠': 15,
    '📚📚📚': 10,
    '✏️✏️✏️': 8,
    '❌❌❌': 0,
}

const SYMBOLS = ['📚', '✏️', '🧠', '🎓', '🔥', '💯', '❌']

function getCombinationMultiplier(symbols) {
    const combo = symbols.join('')
    return PAYOUTS[combo] || 0
}
```

**Часть эндпоинта**

```js
// Валидация ставки
if (![10, 50, 100].includes(bet)) {
    return res.status(400).json({ error: 'Недопустимая ставка' })
}

try {
    // Получаем текущий баланс
    const user = db
        .prepare('SELECT balance FROM users WHERE id = ?')
        .get(req.session.userId)
    if (!user || user.balance < bet) {
        return res.status(400).json({ error: 'Недостаточно баллов' })
    }

    // Генерируем случайный результат
    const resultSymbols = Array.from(
        { length: 3 },
        () => SYMBOLS[Math.floor(Math.random() * SYMBOLS.length)],
    )
    const multiplier = getCombinationMultiplier(resultSymbols)
    const winAmount = multiplier * bet

    // Обновляем баланс в БД
    const newBalance = user.balance - bet + winAmount
    db.prepare('UPDATE users SET balance = ? WHERE id = ?').run(
        newBalance,
        req.session.userId,
    )

    // Отправляем результат
    res.json({
        symbols: resultSymbols,
        winAmount,
        isWin: winAmount > 0,
        newBalance,
    })
} catch (err) {
    console.error(err)
    res.status(500).json({ error: 'Ошибка сервера' })
}
```

### Шаблон игрового процесса

**Игровой экран**

```jsx
const Slot = () => {
    const [currentBet, setCurrentBet] = useState(10)
    const [isSpinning, setIsSpinning] = useState(false)
    const [reelResults, setReelResults] = useState(['📚', '✏️', '🧠']) // начальное состояние

    // Отправка запроса на сервер для спина
    const spin = async () => {
        // ... проверьте, что у юзера достаточно кредов

        setIsSpinning(true)
        setWinMessage('')

        try {
            // ... напишите запрос на бэк и обработайте его
            // Запускаем анимацию, затем устанавливаем результат от сервера
            animateAndSetResult(data.symbols, data.winAmount, data.isWin)
            setBalance((prev) => prev - currentBet + (data.winAmount || 0))
        } catch (err) {
            console.error(err)
            setWinMessage('❌ Ошибка соединения с сервером')
            setIsSpinning(false)
        }
    }

    // Анимация + установка результата
    const animateAndSetResult = (symbols, winAmount, isWin) => {
        // Анимация длится 1 секунду после ответа сервера
        setTimeout(() => {
            setReelResults(symbols)

            if (isWin) {
                setWinMessage(
                    `🎉 ПОЗДРАВЛЯЕМ! Вы получили ${winAmount} баллов! 🎉`,
                )
            } else {
                setWinMessage('ВЫ ПРОИГРАЛИ')
            }

            setIsSpinning(false)
        }, 1000)
    }

    const selectBet = (amount) => {
        // Проверка, что не меняем бет во время спина
        if (!isSpinning) setCurrentBet(amount)
    }

    return (
        <div className="game-container">
            <Header />

            <div className="slot-machine">
                <div className="slot-machine-header">
                    <h2>🎲 DROP BOX 🎲</h2>
                </div>
                <SlotMachine symbols={reelResults} isSpinning={isSpinning} />
                <div className="win-message">{message}</div>;
                <div className="bet-section">
                    <h3>Выберите ставку</h3>
                    <div className="bet-buttons">
                        {bets.map((amount) => (
                            <button
                                key={amount}
                                className={`bet-btn ${currentBet === amount ? 'active' : ''}`}
                                onClick={() => onSelectBet(amount)}
                                disabled={isSpinning}>
                                <span className="bet-amount">{amount}</span>
                                <span className="bet-label">баллов</span>
                            </button>
                        ))}
                    </div>
                </div>
                <button
                    className="spin-btn"
                    onClick={spin}
                    disabled={isSpinning || balance < currentBet}>
                    <span className="spin-text">КРУТИТЬ</span>
                    <span className="spin-cost">
                        Стоимость: {currentBet} баллов
                    </span>
                </button>
            </div>

            <PayoutTable />
        </div>
    )
}

export default GameScreen
```

**Шаблон компонента SlotMachine**

```jsx
import React from 'react'
import Reel from './Reel'

const SlotMachine = ({ symbols, isSpinning }) => {
    return (
        <div className="slots-container">
            {[0, 1, 2].map((index) => (
                <div className="slot-wrapper" key={index}>
                    <Reel symbol={symbols[index]} isSpinning={isSpinning} />
                </div>
            ))}
        </div>
    )
}

export default SlotMachine
```

**Шаблон компонента Reel**

```jsx
import React, { useEffect, useRef } from 'react'

// Все возможные символы (для анимации "прокрутки"), ДОЛЖНЫ СОВПАДАТЬ С БЭКОМ
const ALL_SYMBOLS = ['📚', '✏️', '🧠', '🎓', '🔥', '💯', '❌']

const Reel = ({ symbol, isSpinning }) => {
    const reelRef = useRef(null)

    useEffect(() => {
        if (!reelRef.current) return

        if (isSpinning) {
            reelRef.current.classList.add('spinning')
            // Сброс позиции для анимации
            reelRef.current.style.top = '0'
        } else {
            reelRef.current.classList.remove('spinning')
            // Найти индекс финального символа
            const index = ALL_SYMBOLS.indexOf(symbol)
            if (index !== -1) {
                // Устанавливаем смещение так, чтобы нужный символ оказался по центру
                // Каждый символ занимает 100px по высоте
                const offset = -index * 100
                reelRef.current.style.top = `${offset}px`
            }
        }
    }, [isSpinning, symbol])

    return (
        <div className="slot">
            <div className="reel" ref={reelRef}>
                {ALL_SYMBOLS.map((sym, i) => (
                    <div className="symbol" key={i}>
                        {sym}
                    </div>
                ))}
            </div>
        </div>
    )
}

export default Reel
```

## Алгоритм выполнения

1. Создайте форк репозитория в организации `41ISR` с названием `csrf-session-вашафамилия`
2. Используя ветку `wip` разработайте проект
3. Зафиксируйте изменения в вашем репозитории
4. Когда задание будет выполнено - создайте пул реквест из ветки `wip` на ветку `main` и укажите меня ([ktkv419](https://github.com/ktkv419)) как reviewer
