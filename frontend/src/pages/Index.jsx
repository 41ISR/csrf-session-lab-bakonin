import { useRef } from "react"
import { useEffect } from "react"
import { useState } from "react"
import { useNavigate } from "react-router-dom"
import { useAuthStore } from "../store/useAuthStore"
import useAppStore from "../store/useAppStore"
import GameScreen from "../components/Gamescreen"

const Index = () => {
    const navigate = useNavigate()
    const { user, getCsrfToken
    } = useAuthStore()
    const { balance, setBalance } = useAppStore()

    useEffect(() => {
        setBalance(user.user.balance)
    }, [user])

    return (
        
        <div id="game-screen" className="screen">
            
            <div className="game-container">
                <GameScreen />
            </div>
        </div>
    )
}

export default Index
