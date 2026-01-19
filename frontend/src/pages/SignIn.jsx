import { useState } from "react"
import { handleFormChange } from "../utils"
import { useNavigate } from "react-router-dom"

const SignIn = () => {

    const navigate = useNavigate()

    const [error, setError] = useState(undefined)
    const [data, setData] = useState({ name: "", password: "" })
    const handleSubmit = async (e) => {
        e.preventDefault()
        setError(undefined)

        const user = {
            name: data.name,
            password: data.password
        }



        try {
            const res = await fetch(`${import.meta.env.VITE_URL}/auth/signin`, {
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

    return (<div id="auth-screen" className="screen active">
        <div className="auth-container">
            <h1 className="casino-title">🎲 [ПРИДУМАЙТЕ НАЗВАНИЕ]</h1>
            <div className="auth-tabs">
                <button className="tab-btn" onClick={() => navigate("/signup")}>
                    Регистрация
                </button>
            </div>
            <form onSubmit={handleSubmit} id="login-form" className="auth-form active">
                {error && <p className="form-error">{error}</p>}
                <div className="form-group">
                    <label>Имя пользователя</label>
                    <input
                        onChange={(e) => handleFormChange(e, setData)}
                        value={data.name}
                        name="name"
                        type="text"
                        placeholder="Введите имя"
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