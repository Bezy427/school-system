
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  School,
  User,
  Mail,
  Lock,
  Eye,
  EyeOff,
  GraduationCap,
  ArrowRight,
  Phone,
  CalendarDays,
  Users,
} from "lucide-react";

const API_URL = import.meta.env.VITE_API_URL || "http://localhost:8080";

export default function Register() {
  const navigate = useNavigate();

  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const [formData, setFormData] = useState({
    username: "",
    firstName: "",
    lastName: "",
    email: "",
    registrationNumber: "",
    grade: "",
    gender: "",
    dateOfBirth: "",
    parentContact: "",
    password: "",
    confirmPassword: "",
  });

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const handleChange = (event) => {
    const { name, value } = event.target;

    setFormData((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    setError("");
    setSuccess("");

    if (Object.values(formData).some((value) => !String(value).trim())) {
      setError("Please complete all fields.");
      return;
    }

    if (formData.password.length < 8) {
      setError("Password must contain at least 8 characters.");
      return;
    }

    if (formData.password !== formData.confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    const registrationData = {
      username: formData.username.trim(),
      firstName: formData.firstName.trim(),
      lastName: formData.lastName.trim(),
      email: formData.email.trim(),
      registrationNumber: formData.registrationNumber.trim(),
      grade: formData.grade,
      gender: formData.gender,
      dateOfBirth: formData.dateOfBirth,
      parentContact: formData.parentContact.trim(),
      password: formData.password,
      confirmPassword: formData.confirmPassword,
    };

    setIsSubmitting(true);

    try {
      const response = await fetch(`${API_URL}/students`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(registrationData),
      });

      // Read the response as text first. This also handles empty responses.
      const responseText = await response.text();

      console.log("Registration URL:", `${API_URL}/students`);
      console.log("Registration status:", response.status);
      console.log("Registration response:", responseText);

      let data = null;

      try {
        data = responseText ? JSON.parse(responseText) : null;
      } catch {
        data = null;
      }

      if (!response.ok) {
        console.error("Backend registration failure:", {
          status: response.status,
          response: data || responseText,
        });

        throw new Error(
          data?.message ||
            data?.detail ||
            data?.error ||
            `Registration failed. HTTP ${response.status}: ${
              responseText || "No response body"
            }`
        );
      }

      setSuccess("Registration successful! You can now log in.");

      setFormData({
        username: "",
        firstName: "",
        lastName: "",
        email: "",
        registrationNumber: "",
        grade: "",
        gender: "",
        dateOfBirth: "",
        parentContact: "",
        password: "",
        confirmPassword: "",
      });

      setTimeout(() => {
        navigate("/login");
      }, 2000);
    } catch (err) {
      console.error("Registration error:", err);

      setError(
        err.message || "Unable to connect to the school server."
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  const inputClass =
    "w-full rounded-lg border border-gray-300 bg-white px-4 py-3 text-sm outline-none transition focus:border-[#650d27] focus:ring-2 focus:ring-[#650d27]/10";

  const labelClass = "mb-2 block text-sm font-medium text-gray-700";

  return (
    <div className="min-h-screen bg-gray-50 px-4 py-10">
      <div className="mx-auto max-w-5xl overflow-hidden rounded-2xl bg-white shadow-xl">
        <div className="grid md:grid-cols-2">
          {/* Left panel */}
          <div className="hidden flex-col justify-between bg-[#650d27] p-10 text-white md:flex">
            <div>
              <div className="mb-10 flex items-center gap-3">
                <div className="rounded-xl bg-white/15 p-3">
                  <School size={30} />
                </div>

                <div>
                  <h1 className="text-xl font-bold">
                    Dombotombo
                  </h1>
                  <p className="text-sm text-white/75">
                    Government Primary School
                  </p>
                </div>
              </div>

              <h2 className="mb-5 text-3xl font-bold leading-tight">
                Start your learning journey with us.
              </h2>

              <p className="leading-7 text-white/75">
                Create your student account to access your academic
                information, subjects, examination schedules and
                school updates.
              </p>

              <div className="mt-10 space-y-6">
                <div className="flex items-center gap-4">
                  <GraduationCap size={25} />
                  <span>Access your academic dashboard</span>
                </div>

                <div className="flex items-center gap-4">
                  <Users size={25} />
                  <span>Stay connected with your school</span>
                </div>

                <div className="flex items-center gap-4">
                  <CalendarDays size={25} />
                  <span>Keep track of school activities</span>
                </div>
              </div>
            </div>

            <p className="text-sm text-white/60">
              © {new Date().getFullYear()} Dombotombo Government
              Primary School
            </p>
          </div>

          {/* Registration form */}
          <div className="p-6 sm:p-10">
            <div className="mb-8">
              <div className="mb-4 flex items-center gap-3 md:hidden">
                <div className="rounded-lg bg-[#650d27] p-2 text-white">
                  <School size={24} />
                </div>

                <div>
                  <h1 className="font-bold text-gray-900">
                    Dombotombo
                  </h1>
                  <p className="text-xs text-gray-500">
                    Government Primary School
                  </p>
                </div>
              </div>

              <h2 className="text-2xl font-bold text-gray-900">
                Create Student Account
              </h2>

              <p className="mt-2 text-sm text-gray-500">
                Enter your details to register.
              </p>
            </div>

            {error && (
              <div className="mb-5 rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700">
                {error}
              </div>
            )}

            {success && (
              <div className="mb-5 rounded-lg border border-green-200 bg-green-50 p-3 text-sm text-green-700">
                {success}
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-5">
              {/* Personal information */}
              <div>
                <h3 className="mb-4 text-sm font-semibold uppercase tracking-wide text-[#650d27]">
                  Personal Information
                </h3>

                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <label className={labelClass}>First Name</label>
                    <div className="relative">
                      <User
                        size={18}
                        className="absolute left-3 top-3.5 text-gray-400"
                      />
                      <input
                        className={`${inputClass} pl-10`}
                        type="text"
                        name="firstName"
                        placeholder="First name"
                        value={formData.firstName}
                        onChange={handleChange}
                        required
                      />
                    </div>
                  </div>

                  <div>
                    <label className={labelClass}>Last Name</label>
                    <input
                      className={inputClass}
                      type="text"
                      name="lastName"
                      placeholder="Last name"
                      value={formData.lastName}
                      onChange={handleChange}
                      required
                    />
                  </div>

                  <div>
                    <label className={labelClass}>Username</label>
                    <input
                      className={inputClass}
                      type="text"
                      name="username"
                      placeholder="Choose a username"
                      value={formData.username}
                      onChange={handleChange}
                      required
                    />
                  </div>

                  <div>
                    <label className={labelClass}>Email Address</label>
                    <div className="relative">
                      <Mail
                        size={18}
                        className="absolute left-3 top-3.5 text-gray-400"
                      />
                      <input
                        className={`${inputClass} pl-10`}
                        type="email"
                        name="email"
                        placeholder="example@email.com"
                        value={formData.email}
                        onChange={handleChange}
                        required
                      />
                    </div>
                  </div>

                  <div>
                    <label className={labelClass}>
                      Registration Number
                    </label>
                    <input
                      className={inputClass}
                      type="text"
                      name="registrationNumber"
                      placeholder="Student registration number"
                      value={formData.registrationNumber}
                      onChange={handleChange}
                      required
                    />
                  </div>

                  <div>
                    <label className={labelClass}>Grade</label>
                    <select
                      className={inputClass}
                      name="grade"
                      value={formData.grade}
                      onChange={handleChange}
                      required
                    >
                      <option value="">Select grade</option>
                      {[1, 2, 3, 4, 5, 6, 7].map((grade) => (
                        <option key={grade} value={grade}>
                          Grade {grade}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className={labelClass}>Gender</label>
                    <select
                      className={inputClass}
                      name="gender"
                      value={formData.gender}
                      onChange={handleChange}
                      required
                    >
                      <option value="">Select gender</option>
                      <option value="Male">Male</option>
                      <option value="Female">Female</option>
                    </select>
                  </div>

                  <div>
                    <label className={labelClass}>Date of Birth</label>
                    <input
                      className={inputClass}
                      type="date"
                      name="dateOfBirth"
                      value={formData.dateOfBirth}
                      onChange={handleChange}
                      required
                    />
                  </div>

                  <div className="sm:col-span-2">
                    <label className={labelClass}>
                      Parent / Guardian Contact
                    </label>
                    <div className="relative">
                      <Phone
                        size={18}
                        className="absolute left-3 top-3.5 text-gray-400"
                      />
                      <input
                        className={`${inputClass} pl-10`}
                        type="tel"
                        name="parentContact"
                        placeholder="Parent or guardian phone number"
                        value={formData.parentContact}
                        onChange={handleChange}
                        required
                      />
                    </div>
                  </div>
                </div>
              </div>

              {/* Account security */}
              <div>
                <h3 className="mb-4 text-sm font-semibold uppercase tracking-wide text-[#650d27]">
                  Account Security
                </h3>

                <div className="space-y-4">
                  <div>
                    <label className={labelClass}>Password</label>
                    <div className="relative">
                      <Lock
                        size={18}
                        className="absolute left-3 top-3.5 text-gray-400"
                      />
                      <input
                        className={`${inputClass} pl-10 pr-11`}
                        type={showPassword ? "text" : "password"}
                        name="password"
                        placeholder="At least 8 characters"
                        value={formData.password}
                        onChange={handleChange}
                        required
                      />
                      <button
                        type="button"
                        onClick={() => setShowPassword(!showPassword)}
                        className="absolute right-3 top-3.5 text-gray-400 hover:text-gray-700"
                      >
                        {showPassword ? (
                          <EyeOff size={18} />
                        ) : (
                          <Eye size={18} />
                        )}
                      </button>
                    </div>
                  </div>

                  <div>
                    <label className={labelClass}>
                      Confirm Password
                    </label>
                    <div className="relative">
                      <Lock
                        size={18}
                        className="absolute left-3 top-3.5 text-gray-400"
                      />
                      <input
                        className={`${inputClass} pl-10 pr-11`}
                        type={showConfirmPassword ? "text" : "password"}
                        name="confirmPassword"
                        placeholder="Confirm your password"
                        value={formData.confirmPassword}
                        onChange={handleChange}
                        required
                      />
                      <button
                        type="button"
                        onClick={() =>
                          setShowConfirmPassword(!showConfirmPassword)
                        }
                        className="absolute right-3 top-3.5 text-gray-400 hover:text-gray-700"
                      >
                        {showConfirmPassword ? (
                          <EyeOff size={18} />
                        ) : (
                          <Eye size={18} />
                        )}
                      </button>
                    </div>
                  </div>
                </div>
              </div>

              <button
                type="submit"
                disabled={isSubmitting}
                className="flex w-full items-center justify-center gap-2 rounded-lg bg-[#650d27] px-5 py-3 font-semibold text-white transition hover:bg-[#4d0a1e] disabled:cursor-not-allowed disabled:opacity-60"
              >
                {isSubmitting ? "Creating Account..." : "Create Account"}
                {!isSubmitting && <ArrowRight size={18} />}
              </button>
            </form>

            <p className="mt-6 text-center text-sm text-gray-500">
              Already have an account?{" "}
              <Link
                to="/login"
                className="font-semibold text-[#650d27] hover:underline"
              >
                Sign in
              </Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
