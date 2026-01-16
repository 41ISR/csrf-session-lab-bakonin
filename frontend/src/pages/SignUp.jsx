import { handleFormChange } from "../utils"
import { useNavigate } from "react-router-dom"


const SignUp = () => {


    const navigate = useNavigate()

    const [error, setError] = useState(undefined)
    const [data, setData] = useState({ name: "", email: "", password: "", confirmPassword: "" })
    const handleSubmit = async (e) => {
        e.preventDefault()
        setError(undefined)
        if (data.password != data.confirmPassword) {
            setError("passwords dont match")
            return
        }
        const user = {

            name: data.name,
            email: data.email,
            password: data.password
        }


        try {
            const res = await fetch(`${import.meta.env.VITE_URL}/auth/signup`, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify(user),
                credentials: "include"
            })

            const data = await res.json()

            if (!res.ok) throw new Error(data.error)

            navigate("/")

        } catch (error) {
            console.error(error)
            setError(error.message)
        }
    }


    return (
        <div id="auth-screen" className="screen active">
            <div className="auth-container">
                <h1 className="casino-title">🎲 [ПРИДУМАЙТЕ НАЗВАНИЕ]</h1>
                <div className="auth-tabs">
                    <button className="tab-btn" onClick={() => navigate("/signin")}>
                        login
                    </button>
                </div>
                <form onSubmit={handleSubmit} id="signup-form" className="auth-form">
                    {error && <p className="form-error">{error}</p>}
                    <div className="form-group">
                        <label>Имя пользователя</label>
                        <input
                            onChange={(e) => handleFormChange(e, setData)}
                            value={data.name}
                            name="name"
                            type="text"
                            placeholder="Придумайте имя"
                            required=""
                        />
                    </div>
                    <div className="form-group">
                        <label>Email</label>
                        <input
                            onChange={(e) => handleFormChange(e, setData)}
                            value={data.email}
                            name="email"
                            type="email"
                            placeholder="Введите email"
                            required=""
                        />
                    </div>
                    <div className="form-group">
                        <label>Пароль</label>
                        <input
                            onChange={(e) => handleFormChange(e, setData)}
                            value={data.password}
                            name="password"
                            type="password"
                            placeholder="Придумайте пароль"
                            required=""
                        />
                    </div>
                    <div className="form-group">
                        <label>Подтвердите пароль</label>
                        <input
                            onChange={(e) => handleFormChange(e, setData)}
                            value={data.confirmPassword}
                            name="confirmPassword"
                            type="password"
                            placeholder="Повторите пароль"
                            required=""
                        />
                    </div>
                    <button type="submit" className="btn btn-primary" onClick={() => navigate("/")}>
                        Создать аккаунт
                    </button>
                </form>
            </div>
        </div>
    )
}

export default SignUp