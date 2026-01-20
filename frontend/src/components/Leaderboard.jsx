import { useEffect } from "react"
import useAppStore from "../store/useAppStore"
// import useAppStore from "../store/useAppStore"
const Leaderboard = () => {
    const { leaderboard, setLeaderboard } = useAppStore()

    const updateLeaderboard = async () => {
        try {
            const res = await fetch(`${import.meta.env.VITE_URL}/leaderboard`)

            if (!res.ok) throw new Error(res.error)

            const data = await res.json()

            if (!data) return

            setLeaderboard(data)
        } catch (err) {
            console.error(err)
        }
    }
    

    useEffect(() => {
        updateLeaderboard()
        const interval = setInterval(() => {
            updateLeaderboard()
        }, 500)
        return () => { clearInterval(interval) }
    }, [])

    return (
        <div id="leaderboard-screen" className="screen">
            <h2>🏆 Топ-10 игроков</h2>
            <ol>
                <div className="leaderboard-table">
                    <div className="leaderboard-header">
                        <span>Место</span>
                        <span>Студент</span>
                        <span>Баллы</span>
                    </div>
                    {leaderboard.sort((a, b) => b.balance - a.balance).map((el, i) => (
                        <div className={`leaderboard-row${i+1<=3?` rank-${i+1}`:""}`} key={el.id}>
                            <span className="rank">#{i + 1}</span>
                            <span className="username">{el.name}</span>
                            <span className="score">{el.balance}winnings</span>
                        </div>
                    ))}
                </div>
            </ol>
        </div>
    )
}

export default Leaderboard