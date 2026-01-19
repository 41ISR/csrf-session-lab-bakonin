import { useState } from "react"
import Header from "./Header"
import SlotMachine from "./SlotMachine"
import PayoutTable from "./PayoutTable"
import useAppStore from "../store/useAppStore"

const bets = [10, 50, 100]
const GameScreen = () => {
    const { balance, setBalance } = useAppStore()
    const [winMessage, setWinMessage] = useState(undefined)
    const [currentBet, setCurrentBet] = useState(10)
    const [isSpinning, setIsSpinning] = useState(false)
    const [reelResults, setReelResults] = useState(['📚', '✏️', '🧠']) // начальное состояние

    // Отправка запроса на сервер для спина
    const spin = async () => {
        if (balance < currentBet) {
            setWinMessage('not enough money')
            return;
        }
        // ... проверьте, что у юзера достаточно кредов

        setIsSpinning(true)
        setWinMessage('')

        try {

            const response = await fetch(`${import.meta.env.VITE_URL}/api/spin`, {
                method: 'POST',
                credentials: "include",
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({ bet: currentBet }),
            })

            if (!response.ok) {
                throw new Error('Network error')
            }

            const data = await response.json()


            animateAndSetResult(data.symbols, data.winAmount, data.isWin)
            setBalance(data.newBalance)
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
                setWinMessage('[ПРИДУМАЙТЕ ФРАЗУ ПРОИГРЫША]')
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
                    <h2>🎲 [ПРИДУМАЙТЕ НАЗВАНИЕ ИГРЫ] 🎲</h2>
                </div>
                <SlotMachine symbols={reelResults} isSpinning={isSpinning} />
                <div className="win-message">{winMessage}</div>;
                <div className="bet-section">
                    <h3>Выберите ставку</h3>
                    <div className="bet-buttons">
                        {bets.map((amount) => (
                            <button
                                key={amount}
                                className={`bet-btn ${currentBet === amount ? 'active' : ''}`}
                                onClick={() => setCurrentBet(amount)}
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