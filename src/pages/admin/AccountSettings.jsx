
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
    getMyPrincipal,
    updateMyPrincipal,
    changeMyPrincipalPassword,
} from "../../services/adminService";

const initialProfile = {
    firstName: "",
    lastName: "",
    email: "",
    username: "",
};

const inputStyle = {
    width: "100%",
    padding: "12px 14px",
    border: "1px solid #ddd",
    borderRadius: "8px",
    fontSize: "14px",
    outline: "none",
    boxSizing: "border-box",
    background: "#fff",
};

const labelStyle = {
    display: "block",
    marginBottom: "8px",
    fontSize: "13px",
    fontWeight: "600",
    color: "#444",
};

const primaryButton = {
    background: "#650d27",
    color: "#fff",
    border: "none",
    borderRadius: "8px",
    padding: "12px 20px",
    fontWeight: "600",
    cursor: "pointer",
};

function Message({ message }) {
    if (!message.text) return null;

    return (
        <div
            role="alert"
            style={{
                padding: "12px 15px",
                borderRadius: "8px",
                marginBottom: "18px",
                fontSize: "14px",
                background: message.type === "success" ? "#eaf7ef" : "#fff0f0",
                color: message.type === "success" ? "#176b36" : "#a32121",
                border: `1px solid ${
                    message.type === "success" ? "#b9e5c7" : "#f0c2c2"
                }`,
            }}
        >
            {message.text}
        </div>
    );
}

export default function AccountSettings() {
    const [profile, setProfile] = useState(initialProfile);
    const [officeLocation, setOfficeLocation] = useState("");
    const [startDate, setStartDate] = useState("");

    const [currentPassword, setCurrentPassword] = useState("");
    const [password, setPassword] = useState("");
    const [confirmPassword, setConfirmPassword] = useState("");

    const [loading, setLoading] = useState(true);
    const [savingProfile, setSavingProfile] = useState(false);
    const [savingPassword, setSavingPassword] = useState(false);

    const [profileMessage, setProfileMessage] = useState({
        type: "",
        text: "",
    });

    const [passwordMessage, setPasswordMessage] = useState({
        type: "",
        text: "",
    });

    useEffect(() => {
        let active = true;

        async function loadProfile() {
            try {
                const data = await getMyPrincipal();

                if (!active) return;

                setProfile({
                    firstName: data?.firstName || "",
                    lastName: data?.lastName || "",
                    email: data?.email || "",
                    username: data?.username || "",
                });

                setOfficeLocation(data?.officeLocation || "");
                setStartDate(data?.startDate || "");
            } catch (error) {
                if (active) {
                    setProfileMessage({
                        type: "error",
                        text: error.message || "Unable to load your account details.",
                    });
                }
            } finally {
                if (active) setLoading(false);
            }
        }

        loadProfile();

        return () => {
            active = false;
        };
    }, []);

    function handleProfileChange(event) {
        const { name, value } = event.target;

        setProfile((previous) => ({
            ...previous,
            [name]: value,
        }));
    }

    async function handleProfileSubmit(event) {
        event.preventDefault();
        setSavingProfile(true);
        setProfileMessage({ type: "", text: "" });

        try {
            const updated = await updateMyPrincipal({
                firstName: profile.firstName.trim(),
                lastName: profile.lastName.trim(),
                email: profile.email.trim(),
                username: profile.username.trim(),
            });

            if (updated) {
                setProfile({
                    firstName: updated.firstName || "",
                    lastName: updated.lastName || "",
                    email: updated.email || "",
                    username: updated.username || "",
                });

                setOfficeLocation(updated.officeLocation || officeLocation);
                setStartDate(updated.startDate || startDate);
            }

            setProfileMessage({
                type: "success",
                text: "Your profile details have been updated successfully.",
            });
        } catch (error) {
            setProfileMessage({
                type: "error",
                text: error.message || "Unable to update your profile.",
            });
        } finally {
            setSavingProfile(false);
        }
    }

    async function handlePasswordSubmit(event) {
        event.preventDefault();
        setPasswordMessage({ type: "", text: "" });

        if (!currentPassword || !password || !confirmPassword) {
            setPasswordMessage({
                type: "error",
                text: "Please complete all password fields.",
            });
            return;
        }

        if (password.length < 8) {
            setPasswordMessage({
                type: "error",
                text: "Your new password must contain at least 8 characters.",
            });
            return;
        }

        if (password !== confirmPassword) {
            setPasswordMessage({
                type: "error",
                text: "The new password and confirmation do not match.",
            });
            return;
        }

        setSavingPassword(true);

        try {
            await changeMyPrincipalPassword({
                currentPassword,
                password,
                confirmPassword,
            });

            setCurrentPassword("");
            setPassword("");
            setConfirmPassword("");

            setPasswordMessage({
                type: "success",
                text: "Your password has been changed successfully.",
            });
        } catch (error) {
            setPasswordMessage({
                type: "error",
                text: error.message || "Unable to change your password.",
            });
        } finally {
            setSavingPassword(false);
        }
    }

    return (
        <div className="account-settings-page">
            <style>{`
                .account-settings-page {
                    min-height: 100vh;
                    background: #f6f7f9;
                    padding: 32px;
                    color: #292929;
                    font-family: Arial, sans-serif;
                }

                .settings-container {
                    max-width: 1050px;
                    margin: 0 auto;
                }

                .settings-back {
                    display: inline-flex;
                    align-items: center;
                    gap: 8px;
                    color: #650d27;
                    text-decoration: none;
                    font-size: 14px;
                    font-weight: 600;
                    margin-bottom: 25px;
                }

                .settings-heading {
                    margin-bottom: 28px;
                }

                .settings-heading h1 {
                    margin: 0 0 8px;
                    font-size: 28px;
                    color: #650d27;
                }

                .settings-heading p {
                    margin: 0;
                    color: #777;
                    font-size: 14px;
                }

                .settings-card {
                    background: #fff;
                    border: 1px solid #e9e9e9;
                    border-radius: 13px;
                    padding: 27px;
                    margin-bottom: 22px;
                    box-shadow: 0 3px 12px rgba(0,0,0,.035);
                }

                .settings-card-heading {
                    border-bottom: 1px solid #eee;
                    padding-bottom: 17px;
                    margin-bottom: 22px;
                }

                .settings-card-heading h2 {
                    color: #650d27;
                    font-size: 18px;
                    margin: 0 0 6px;
                }

                .settings-card-heading p {
                    color: #888;
                    font-size: 13px;
                    margin: 0;
                }

                .settings-grid {
                    display: grid;
                    grid-template-columns: repeat(2, minmax(0, 1fr));
                    gap: 20px;
                }

                .settings-field {
                    min-width: 0;
                }

                .settings-field input {
                    transition: border-color .2s, box-shadow .2s;
                }

                .settings-field input:focus {
                    border-color: #790d29 !important;
                    box-shadow: 0 0 0 3px rgba(121,13,41,.08);
                }

                .settings-readonly {
                    background: #f5f5f5 !important;
                    color: #777;
                }

                .settings-button {
                    display: inline-flex;
                    align-items: center;
                    justify-content: center;
                    gap: 8px;
                    transition: opacity .2s;
                }

                .settings-button:hover {
                    opacity: .9;
                }

                .settings-button:disabled {
                    opacity: .6;
                    cursor: not-allowed;
                }

                .settings-footer {
                    display: flex;
                    justify-content: flex-end;
                    margin-top: 24px;
                }

                .settings-loading {
                    padding: 60px 20px;
                    text-align: center;
                    color: #777;
                }

                .settings-info {
                    background: #fbf7f0;
                    border-left: 4px solid #d5ad55;
                    border-radius: 6px;
                    padding: 13px 15px;
                    color: #725b2c;
                    font-size: 13px;
                    line-height: 1.6;
                    margin-top: 20px;
                }

                @media (max-width: 650px) {
                    .account-settings-page {
                        padding: 20px 14px;
                    }

                    .settings-card {
                        padding: 20px 16px;
                    }

                    .settings-grid {
                        grid-template-columns: 1fr;
                    }

                    .settings-heading h1 {
                        font-size: 23px;
                    }

                    .settings-footer button {
                        width: 100%;
                    }
                }
            `}</style>

            <div className="settings-container">
                <Link to="/admin" className="settings-back">
                    <span aria-hidden="true">←</span> Back to Dashboard
                </Link>

                <div className="settings-heading">
                    <h1>Account Settings</h1>
                    <p>
                        Manage your principal account information and security.
                    </p>
                </div>

                {loading ? (
                    <div className="settings-card settings-loading">
                        Loading your account information...
                    </div>
                ) : (
                    <>
                        {/* PROFILE INFORMATION */}
                        <section className="settings-card">
                            <div className="settings-card-heading">
                                <h2>Personal Information</h2>
                                <p>Update the information associated with your account.</p>
                            </div>

                            <Message message={profileMessage} />

                            <form onSubmit={handleProfileSubmit}>
                                <div className="settings-grid">
                                    <div className="settings-field">
                                        <label style={labelStyle}>First Name</label>
                                        <input
                                            style={inputStyle}
                                            name="firstName"
                                            value={profile.firstName}
                                            onChange={handleProfileChange}
                                            placeholder="Enter first name"
                                            required
                                        />
                                    </div>

                                    <div className="settings-field">
                                        <label style={labelStyle}>Last Name</label>
                                        <input
                                            style={inputStyle}
                                            name="lastName"
                                            value={profile.lastName}
                                            onChange={handleProfileChange}
                                            placeholder="Enter last name"
                                            required
                                        />
                                    </div>

                                    <div className="settings-field">
                                        <label style={labelStyle}>Email Address</label>
                                        <input
                                            style={inputStyle}
                                            type="email"
                                            name="email"
                                            value={profile.email}
                                            onChange={handleProfileChange}
                                            placeholder="Enter email address"
                                            required
                                        />
                                    </div>

                                    <div className="settings-field">
                                        <label style={labelStyle}>Username</label>
                                        <input
                                            style={inputStyle}
                                            name="username"
                                            value={profile.username}
                                            onChange={handleProfileChange}
                                            placeholder="Enter username"
                                            required
                                        />
                                    </div>

                                    <div className="settings-field">
                                        <label style={labelStyle}>Office Location</label>
                                        <input
                                            style={inputStyle}
                                            className="settings-readonly"
                                            value={officeLocation}
                                            readOnly
                                        />
                                    </div>

                                    <div className="settings-field">
                                        <label style={labelStyle}>Start Date</label>
                                        <input
                                            style={inputStyle}
                                            className="settings-readonly"
                                            value={startDate}
                                            readOnly
                                        />
                                    </div>
                                </div>

                                <div className="settings-footer">
                                    <button
                                        type="submit"
                                        className="settings-button"
                                        style={primaryButton}
                                        disabled={savingProfile}
                                    >
                                        {savingProfile ? "Saving..." : "Save Profile Changes"}
                                    </button>
                                </div>
                            </form>
                        </section>

                        {/* PASSWORD AND SECURITY */}
                        <section className="settings-card">
                            <div className="settings-card-heading">
                                <h2>Password & Security</h2>
                                <p>
                                    Change your password to keep your account secure.
                                </p>
                            </div>

                            <Message message={passwordMessage} />

                            <form onSubmit={handlePasswordSubmit}>
                                <div className="settings-grid">
                                    <div className="settings-field" style={{ gridColumn: "1 / -1" }}>
                                        <label style={labelStyle}>Current Password</label>
                                        <input
                                            style={inputStyle}
                                            type="password"
                                            autoComplete="current-password"
                                            value={currentPassword}
                                            onChange={(event) =>
                                                setCurrentPassword(event.target.value)
                                            }
                                            placeholder="Enter your current password"
                                            required
                                        />
                                    </div>

                                    <div className="settings-field">
                                        <label style={labelStyle}>New Password</label>
                                        <input
                                            style={inputStyle}
                                            type="password"
                                            autoComplete="new-password"
                                            value={password}
                                            onChange={(event) =>
                                                setPassword(event.target.value)
                                            }
                                            placeholder="Enter new password"
                                            minLength={8}
                                            required
                                        />
                                    </div>

                                    <div className="settings-field">
                                        <label style={labelStyle}>Confirm New Password</label>
                                        <input
                                            style={inputStyle}
                                            type="password"
                                            autoComplete="new-password"
                                            value={confirmPassword}
                                            onChange={(event) =>
                                                setConfirmPassword(event.target.value)
                                            }
                                            placeholder="Confirm new password"
                                            minLength={8}
                                            required
                                        />
                                    </div>
                                </div>

                                <div className="settings-info">
                                    Use a strong password that you do not use on other
                                    websites. Your current password is required to confirm
                                    this change.
                                </div>

                                <div className="settings-footer">
                                    <button
                                        type="submit"
                                        className="settings-button"
                                        style={primaryButton}
                                        disabled={savingPassword}
                                    >
                                        {savingPassword ? "Updating..." : "Update Password"}
                                    </button>
                                </div>
                            </form>
                        </section>
                    </>
                )}
            </div>
        </div>
    );
}
