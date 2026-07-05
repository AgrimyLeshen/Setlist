import { useState, type FormEvent } from "react";
import { getToken } from "./auth/auth";

function CommentCreateButton({entry_id, onNewComment}: {entry_id?: number, onNewComment: (comment: any) => void}) {

    const token = getToken();
    const [comment, setComment] = useState("");

    const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        
        if (comment.trim() === "") {
            alert("Comment cannot be empty.");
            return;
        }
        if (!token) {
            alert("You must be logged in.");
            return;
        }

        try {
            const res = await fetch(`http://localhost:5000/api/entry/${entry_id}/comments`, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                     Authorization: `Bearer ${token}`
                },
                body: JSON.stringify({
                    text: comment,
                }),
            });

            if (!res.ok) throw new Error("Failed to create comment");

            const data = await res.json();
            console.log("Created comment:", data);

            onNewComment(data.comment);
            setComment("");
        } 
        catch (err) {
            console.error(err);
            alert("Something went wrong while creating the comment.");
        }
    };

    return (
        <div>
            <div className="flex flex-cols items-center justify-center my-6 mx-2 gap-4">
                <form id="comment-form" className="col-span-1 w-4/5 h-full" onSubmit={handleSubmit}>
                    <div className="items-center justify-center w-full h-full border border-gray-300 rounded-[10px] p-3">
                        <textarea
                            className="w-full h-full text-black"
                            placeholder="Write your comment..."
                            value={comment}
                            onChange={(event) => setComment(event.target.value)}
                        />
                    </div>
                </form>
                <button
                    type="submit"
                    className="w-1/5 relative -mb-1 rounded-[60px] border border-gray-300 px-3 py-2"
                    form="comment-form"
                >
                    <span className="block text-xl font-semibold tracking-tight text-slate-900">
                        Create Comment
                    </span>
                </button>
            </div>
        </div>
    );
}

export default CommentCreateButton;