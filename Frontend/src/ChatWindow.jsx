import "./ChatWindow.css";
import Chat from "./Chat.jsx";
import { MyContext } from "./MyContext.jsx";
import { useContext, useState } from "react";
import { ScaleLoader } from "react-spinners";
import { API_URL } from "./config.js";

function ChatWindow() {
    const { prompt, setPrompt, currThreadId, setPrevChats, setReply, setNewChat } = useContext(MyContext);
    const [loading, setLoading] = useState(false);
    const [isOpen, setIsOpen] = useState(false);
    const [error, setError] = useState("");

    const getReply = async () => {
        const message = prompt.trim();
        if (!message || loading) return;

        setLoading(true);
        setError("");
        setNewChat(false);

        try {
            const response = await fetch(`${API_URL}/api/chat`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ message, threadId: currThreadId })
            });
            const res = await response.json();

            if (!response.ok) {
                throw new Error(res.error || "Request failed");
            }

            // Add both messages to the chat in one update, then trigger the typing animation
            setPrevChats((prev) => [
                ...prev,
                { role: "user", content: message },
                { role: "assistant", content: res.reply }
            ]);
            setReply(res.reply);
            setPrompt("");
        } catch (err) {
            console.error(err);
            setError(err.message || "Something went wrong. Please try again.");
        } finally {
            setLoading(false);
        }
    };

    const handleProfileClick = () => {
        setIsOpen(!isOpen);
    };

    return (
        <div className="chatWindow">
            <div className="navbar">
                <span>ApexGPT <i className="fa-solid fa-chevron-down"></i></span>
                <div className="userIconDiv" onClick={handleProfileClick}>
                    <span className="userIcon"><i className="fa-solid fa-user"></i></span>
                </div>
            </div>
            {isOpen && (
                <div className="dropDown">
                    <div className="dropDownItem"><i className="fa-solid fa-gear"></i> Settings</div>
                    <div className="dropDownItem"><i className="fa-solid fa-cloud-arrow-up"></i> Upgrade plan</div>
                    <div className="dropDownItem"><i className="fa-solid fa-arrow-right-from-bracket"></i> Log out</div>
                </div>
            )}
            <Chat></Chat>

            <ScaleLoader color="#fff" loading={loading}></ScaleLoader>

            {error && <p className="errorMsg" style={{ color: "#ff6b6b", margin: "0 0 8px" }}>{error}</p>}

            <div className="chatInput">
                <div className="inputBox">
                    <input
                        placeholder="Ask anything"
                        value={prompt}
                        maxLength={4000}
                        onChange={(e) => setPrompt(e.target.value)}
                        onKeyDown={(e) => { if (e.key === "Enter") getReply(); }}
                    />
                    <div id="submit" onClick={getReply}><i className="fa-solid fa-paper-plane"></i></div>
                </div>
                <p className="info">
                    ApexGPT can make mistakes. Check important info.
                </p>
            </div>
        </div>
    );
}

export default ChatWindow;
