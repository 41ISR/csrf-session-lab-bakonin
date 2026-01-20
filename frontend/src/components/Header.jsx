import { useNavigate } from "react-router-dom"
import useAppStore from "../store/useAppStore"

const Header = () => {

    const { balance } = useAppStore()
    const navigate = useNavigate()
    return (
        <header className="game-header">
            <div className="user-info">
                <span className="username">Студент123</span>
                <span className="balance">📊 {balance} баллов</span>
            </div>
            <nav className="game-nav">
                <button className="nav-btn" onClick={() => navigate("/leaderboard")}>
                    🏆 Рейтинг
                </button>
                <button className="nav-btn" onClick={() => navigate("/logout")}>
                    Выход
                </button>
            </nav>
        </header>
    )
}

export default Header
