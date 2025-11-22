import React, { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { toast } from "react-toastify";
import { FaEnvelope, FaLock, FaEye, FaEyeSlash } from "react-icons/fa";
import "./LoginScreen.css";

const LoginScreen = () => {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    email: "",
    password: "",
  });
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleLogin = async (e) => {
    e.preventDefault();

    if (!formData.email || !formData.password) {
      toast.error("Please fill in all fields");
      return;
    }

    setLoading(true);
    try {
      // TODO: Implement actual login API call
      // For now, just navigate to chatbot
      toast.success("Login successful!");
      setTimeout(() => {
        navigate("/chatbot");
      }, 1000);
    } catch (error) {
      toast.error(error.message || "Login failed. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const handleSocialLogin = (provider) => {
    toast.info(`${provider} login coming soon!`);
  };

  return (
    <div className="login-page">
      {/* Left Side - Welcome Section */}
      <div className="login-left">
        <div className="login-logo">
          <div className="logo-square">
            <img src="/Logo.png" alt="Logo" className="logo-image" />
          </div>
        </div>
        <div className="welcome-content">
          <div className="welcome-illustration">
            <div className="illustration-container">
              <img
                src="/Illustration.png"
                alt="Control Panel Illustration"
                className="illustration-image"
              />
            </div>
          </div>
          <div className="welcome-title">Welcome aboard my friend</div>
          <p className="welcome-subtitle">
            just a couple of clicks and we start
          </p>
        </div>
      </div>

      {/* Right Side - Login Form */}
      <div className="login-right">
        <div className="login-form-container">
          <h2 className="login-title">Log in</h2>

          <form onSubmit={handleLogin} className="login-form">
            {/* Email Input */}
            <div className="input-group">
              <FaEnvelope className="input-icon" />
              <input
                type="email"
                name="email"
                placeholder="Email"
                value={formData.email}
                onChange={handleInputChange}
                className="input-field"
                required
              />
            </div>

            {/* Password Input */}
            <div className="input-group password-input-group">
              <FaLock className="input-icon" />
              <input
                type={showPassword ? "text" : "password"}
                name="password"
                placeholder="Password"
                value={formData.password}
                onChange={handleInputChange}
                className="input-field"
                required
              />
              <button
                type="button"
                className="password-toggle"
                onClick={() => setShowPassword(!showPassword)}
              >
                {showPassword ? <FaEyeSlash /> : <FaEye />}
              </button>
            </div>

            {/* Forgot Password Link */}
            <div className="forgot-password">
              <Link to="/forgot-password" className="forgot-link">
                Forgot password?
              </Link>
            </div>

            {/* Login Button */}
            <button type="submit" className="login-button" disabled={loading}>
              {loading ? "Logging in..." : "Log in"}
            </button>
          </form>

          {/* Divider */}
          <div className="divider">
            <div className="divider-line"></div>
            <span className="divider-text">Or</span>
            <div className="divider-line"></div>
          </div>

          {/* Social Login Buttons */}
          <div className="social-buttons">
            <button
              type="button"
              className="social-button google-button"
              onClick={() => handleSocialLogin("Google")}
            >
              <img
                src="/Button-google.png"
                alt="Google Login"
                className="social-button-image"
              />
            </button>
            <button
              type="button"
              className="social-button facebook-button"
              onClick={() => handleSocialLogin("Facebook")}
            >
              <img
                src="/Button-facebook.png"
                alt="Facebook Login"
                className="social-button-image"
              />
            </button>
          </div>

          {/* Register Link */}
          <div className="register-link-container">
            <span className="register-text">Have no account yet?</span>
            <Link to="/register" className="register-button-link">
              <img
                src="/Button-register.png"
                alt="Register"
                className="register-button-image"
              />
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};

export default LoginScreen;
