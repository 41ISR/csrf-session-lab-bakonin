import { handleFormChange } from "../utils"

const SignIn = () => {

    const [data, setData] = useState({name:"", email: "asd"}) 

    // const handleChange = (e) => {
    //     setData(prev => ({...prev, [e.target.name]: e.target.value})
    // }


    return (<div id="auth-screen" className="screen active">
        <div className="auth-container">
            <h1 className="casino-title">🎲 [ПРИДУМАЙТЕ НАЗВАНИЕ]</h1>
            <div className="auth-tabs">
                <button className="tab-btn active" onclick="showLogin()">
                    Вход
                </button>
                <button className="tab-btn" onclick="showSignup()">
                    Регистрация
                </button>
            </div>
            <form id="login-form" className="auth-form active">
                <div className="form-group">
                    <label>Имя пользователя</label>
                    <input onChange={(e) => handleFormChange(e, setData)} name="name" type="text" placeholder="Введите имя" required="" />
                </div>
                <div className="form-group">
                    <label>Пароль</label>
                    <input
                        type="password"
                        placeholder="Введите пароль"
                        required=""
                    />
                </div>
                <button type="submit" className="btn btn-primary">
                    Войти
                </button>
            </form>
        </div>
    </div>)
}

export default SignIn