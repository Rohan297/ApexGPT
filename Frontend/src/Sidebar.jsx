import "./Sidebar.css";
import { useContext, useEffect } from "react";
import { MyContext } from "./MyContext.jsx";
import { v1 as uuidv1 } from "uuid";
import { API_URL } from "./config.js";
import logo from "./assets/blacklogo.png";

function Sidebar() {
    const { allThreads, setAllThreads, currThreadId, prevChats, setNewChat, setPrompt, setReply, setCurrThreadId, setPrevChats } = useContext(MyContext);

    const getAllThreads = async () => {
        try {
            const response = await fetch(`${API_URL}/api/thread`);
            if (!response.ok) throw new Error("Failed to load threads");
            const res = await response.json();
            setAllThreads(res.map((thread) => ({ threadId: thread.threadId, title: thread.title })));
        } catch (err) {
            console.error(err);
        }
    };

    // Refresh the list when the thread changes or a message is added,
    // so a brand-new chat shows up in the sidebar right away
    useEffect(() => {
        getAllThreads();
    }, [currThreadId, prevChats]);

    const createNewChat = () => {
        setNewChat(true);
        setPrompt("");
        setReply(null);
        setCurrThreadId(uuidv1());
        setPrevChats([]);
    };

    const changeThread = async (newThreadId) => {
        try {
            const response = await fetch(`${API_URL}/api/thread/${newThreadId}`);
            if (!response.ok) throw new Error("Failed to load chat");
            const res = await response.json();

            setCurrThreadId(newThreadId);
            setPrevChats(res);
            setNewChat(false);
            setReply(null);
        } catch (err) {
            console.error(err);
        }
    };

    const deleteThread = async (threadId) => {
        try {
            const response = await fetch(`${API_URL}/api/thread/${threadId}`, { method: "DELETE" });
            if (!response.ok) throw new Error("Failed to delete thread");

            setAllThreads((prev) => prev.filter((thread) => thread.threadId !== threadId));

            if (threadId === currThreadId) {
                createNewChat();
            }
        } catch (err) {
            console.error(err);
        }
    };

    return (
        <section className="sidebar">
            <button onClick={createNewChat}>
                <img src={logo} alt="ApexGPT logo" className="logo" />
                <span><i className="fa-solid fa-pen-to-square"></i></span>
            </button>

            <ul className="history">
                {allThreads?.map((thread) => (
                    <li
                        key={thread.threadId}
                        onClick={() => changeThread(thread.threadId)}
                        className={thread.threadId === currThreadId ? "highlighted" : ""}
                    >
                        {thread.title}
                        <i
                            className="fa-solid fa-trash"
                            onClick={(e) => {
                                e.stopPropagation(); // don't open the thread when deleting
                                deleteThread(thread.threadId);
                            }}
                        ></i>
                    </li>
                ))}
            </ul>

            <div className="sign">
                <p>By ApnaCollege &hearts;</p>
            </div>
        </section>
    );
}

export default Sidebar;
