import { Outlet, useNavigate } from 'react-router-dom'
import { useEffect } from 'react'
import axios from 'axios'
import Sidebar from './Sidebar'

export default function Layout() {
    const navigate = useNavigate()

    useEffect(() => {
        axios.get('http://localhost:5000/auth/user', { withCredentials: true })
            .then(res => {
                if (!res.data.user) navigate('/login')
            })
            .catch(() => navigate('/login'))
    }, [])

    const handleLogout = async () => {
        try {
            await axios.post('http://localhost:5000/auth/logout', {}, { withCredentials: true })
            navigate('/login')
        } catch (err) {
            console.error(err)
        }
    }

    return (
        <div className="flex h-screen bg-gray-100">
            <Sidebar onLogout={handleLogout} />
            <main className="flex-1 overflow-y-auto p-6">
                <Outlet />
            </main>
        </div>
    )
}
