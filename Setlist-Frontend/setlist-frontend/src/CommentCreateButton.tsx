

import { useState, type FormEvent } from "react";

function CommentCreateButton() {
    let userComment = ""; {/* insert Fetch */}
    const [comment, setComment] = useState(userComment);

    const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
        if (comment.trim() === "") {
            alert("Comment cannot be empty.");
            return;
        }
        else {
            event.preventDefault();
            console.log("Submitted comment:", comment);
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