import React, { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { toast } from "react-toastify";
import {
  FaEnvelope,
  FaLock,
  FaUser,
  FaEye,
  FaEyeSlash,
} from "react-icons/fa";
import { registerUser } from "../services/api";
import "./RegistrationScreen.css";

const RegistrationScreen = () => {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    password: "",
    confirmPassword: "",
  });
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const validateForm = () => {
    if (
      !formData.name ||
      !formData.email ||
      !formData.password ||
      !formData.confirmPassword
    ) {
      toast.error("Please fill in all fields");
      return false;
    }

    if (formData.password !== formData.confirmPassword) {
      toast.error("Passwords do not match");
      return false;
    }

    if (formData.password.length < 6) {
      toast.error("Password must be at least 6 characters");
      return false;
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(formData.email)) {
      toast.error("Please enter a valid email address");
      return false;
    }

    return true;
  };

  const handleRegister = async (e) => {
    e.preventDefault();
    if (!validateForm()) return;

    setLoading(true);
    try {
      const response = await registerUser(formData);

      if (response.success) {
        // Save user details to localStorage
        localStorage.setItem("user_name", formData.name);
        localStorage.setItem("user_email", formData.email);

        toast.success(response.message || "Registration successful! Welcome!");

        // Automatically navigate to chatbot after 2 seconds
        setTimeout(() => {
          navigate("/chatbot");
        }, 2000);

        // Reset form
        setFormData({
          name: "",
          email: "",
          password: "",
          confirmPassword: "",
        });
      }
    } catch (error) {
      toast.error(error.message || "Registration failed. Please try again.");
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

      {/* Right Side - Registration Form */}
      <div className="login-right">
        <div className="login-form-container">
          <h2 className="login-title">Register</h2>

          <form onSubmit={handleRegister} className="login-form">
            {/* Name Input */}
            <div className="input-group">
              <FaUser className="input-icon" />
              <input
                type="text"
                name="name"
                placeholder="Name"
                value={formData.name}
                onChange={handleInputChange}
                className="input-field"
                required
              />
            </div>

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

            {/* Confirm Password Input */}
            <div className="input-group password-input-group">
              <FaLock className="input-icon" />
              <input
                type={showConfirmPassword ? "text" : "password"}
                name="confirmPassword"
                placeholder="Confirm Password"
                value={formData.confirmPassword}
                onChange={handleInputChange}
                className="input-field"
                required
              />
              <button
                type="button"
                className="password-toggle"
                onClick={() => setShowConfirmPassword(!showConfirmPassword)}
              >
                {showConfirmPassword ? <FaEyeSlash /> : <FaEye />}
              </button>
            </div>

            {/* Register Button */}
            <button type="submit" className="login-button" disabled={loading}>
              {loading ? "Registering..." : "Register"}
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

          {/* Login Link */}
          <div className="register-link-container">
            <div className="register-text">Already have an account?</div>
            <Link to="/login" style={{ textDecoration: 'none', display: 'inline-block', marginTop: '8px' }}>
              <button type="button" className="login-button-secondary">
                Login
              </button>
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};

export default RegistrationScreen;
