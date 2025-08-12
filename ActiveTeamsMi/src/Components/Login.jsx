import React from "react";
import LoginForm from "./components/LoginForm";
import { useNavigate } from "react-router-dom";

const LoginPage = () => {
  const navigate = useNavigate();

  const handleLoginSuccess = (token) => {
    // Optionally decode token or set user context
    navigate("/financial-reports");
  };

  return <LoginForm onLoginSuccess={handleLoginSuccess} />;
};

export default LoginPage;
