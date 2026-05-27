import Router from 'express'
import {register ,user, login, logout} from '../controllers/authController.js'

const userRouter = Router()

userRouter.post('/register', register)

userRouter.post('/login', login)
userRouter.get('/user', user)
userRouter.post('/logout', logout)

export default userRouter