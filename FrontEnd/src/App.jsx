
import AuthMiddleware from "./Middlewares/AuthMiddleware.jsx";
import HomeScreen from "./screens/HomeScreen/HomeScreen.jsx";
import LoginScreen from "./screens/LoginScreen/LoginScreen.jsx";
import RegisterScreen from "./screens/RegisterScreen/RegisterScreen.jsx";
import ForgotPasswordScreen from "./screens/ForgotPasswordScreen/ForgotPasswordScreen.jsx";
import ResetPasswordScreen from "./screens/ResetPasswordScreen/ResetPasswordScreen.jsx";
import ResendEmailVerificationScreen from "./screens/ResendEmailVerificationScreen/ResendEmailVerificationScreen.jsx";
import VerifyEmailScreen from "./screens/VerifyEmailScreen/VerifyEmailScreen.jsx";
import NewWorkspaceScreen from "./screens/NewWorkspaceScreen/NewWorkspaceScreen.jsx";
import { Route, Routes } from "react-router";
import WorkspaceScreen from "./screens/WorkspaceScreen/WorkspaceScreen.jsx"
import { WorkspaceProvider } from "./context/WorkspaceContext.jsx";
import { ChannelContext } from "./context/ChannelContext.jsx";

const App = () => {
  return (
    <Routes>
      <Route element={<AuthMiddleware />}>
        <Route path='/' element={<HomeScreen />} />

        <Route path='/home' element={<HomeScreen />} />

        <Route path='/workspaces/new' element={<NewWorkspaceScreen />} />

        <Route element={<WorkspaceProvider />}>
          <Route path='/workspace/:workspace_id' element={<WorkspaceScreen />} />
          <Route element={<ChannelContext />}>
            <Route path='/workspace/:workspace_id/:channel_id' element={<WorkspaceScreen />} />
          </Route>
        </Route>

      </Route>

      <Route path='/login' element={<LoginScreen />} />
      <Route path='/register' element={<RegisterScreen />} />
      <Route path='/forgot-password' element={<ForgotPasswordScreen />} />
      <Route path='/reset-password' element={<ResetPasswordScreen />} />
      <Route path='/verify-email' element={<VerifyEmailScreen />} />
      <Route path='/resend-email-verification' element={<ResendEmailVerificationScreen />} />
    </Routes>
  )
}

export default App
