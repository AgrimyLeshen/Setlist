import { useParams } from "react-router-dom";
import Footer from "./Footer";
import Header from "./Header";
import HeaderSpacer from "./HeaderSpacer";
import { useEffect, useState } from "react";
import { getToken } from "./auth/auth";
import ListContent from "./ListContent";
import { useAuth } from "./auth/AuthContext";

type Entry = {
  id: number,
  title: string,
  type: string,
  cover_medium: string,
  genre: string
}


export default function UserContentPage() {

    const { interaction } = useParams<{ interaction: string }>();
    const token = getToken();
    const { user } = useAuth();
    const [entries, setEntries] = useState<Entry[]>([]);
    const [title, setTitle] = useState("");
    

    useEffect(() => {
        if (!token) return;

        fetch(`http://localhost:5000/api/user/me/${interaction}`, {
            headers: {
            Authorization: `Bearer ${token}`
        }
        })
        .then(response => response.json())
        .then(data => {setEntries((data))})
        .catch(console.error);

    }, []);

    useEffect(() => {
        switch (interaction) {
            case "rated":
                setTitle("Rated Entries");
                break;
            case "like":
                setTitle("Liked Entries");
                break;
            case "listen":
                setTitle("Listened to Entries");
                break;
            case "backlogs":
                setTitle("Backlog");
                break;
            default:
                setTitle("Entries");
        }
    }, [interaction]);

    return (
        <>
            <Header />
            <HeaderSpacer />
            <>
                <div className="PageHeadline h-[350px] mb-2 flex flex-row justify-center align-center gap-24">    
                    <div className="order-0 flex w-3/11 h-full align-center justify-center">
                        <img className="mx-auto" src="/deco_l.png" alt="Music Note" />
                    </div> 
                    <div className="flex items-center mb-4">
                        <img
                            src={user?.profile_picture ?? "https://preview.redd.it/chibi-and-memes-v0-663xcnz6rivf1.jpeg?width=640&crop=smart&auto=webp&s=3906b7e7b2517e00ff7f56ea170ef34e990e1d37"}
                            className="w-32 h-32 rounded-full"
                        />
                    </div>
                    <div className="order-2 flex w-3/11 align-center justify-center">
                        <img className="mx-auto" src="/deco_r.png" alt="Music Note" />
                    </div>
                </div> 
                <div className="w-full text-center">
                    <h1>{title}</h1>
                </div>
            </>
            <ListContent items={entries}/>
            <Footer />
        </>
    );
}

