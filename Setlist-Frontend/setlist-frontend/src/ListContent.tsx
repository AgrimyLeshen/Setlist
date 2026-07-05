import { useMemo, useState } from "react";
import { Link } from "react-router-dom";

type GalleryItem = {
    id: number;
    title: string;
    type: string;
    cover_medium: string;
    genre: string;
};

export default function ListContent({items}: {items: GalleryItem[]}) {

    const [type, setType] = useState("all");
    const [genre, setGenre] = useState("all");
    const [sort, setSort] = useState("rank");

    const filtered = useMemo(() => {
        let data = [...items];

        if (type !== "all") {
            data = data.filter(e => e.type === type);
        }

        if (genre !== "all") {
            data = data.filter(e => e.genre === genre);
        }

        switch (sort) {
            case "title":
                data.sort((a, b) => a.title.localeCompare(b.title));
                break;
        }

        return data;
    }, [items, type, genre, sort]);

    return (
        <div className="mt-8">
            <div className="w-full border-y py-3">
                <div className="flex justify-start gap-5 max-w-[1050px] mx-auto">
                    <select value={type} onChange={e => setType(e.target.value)}>
                        <option value="all">Type</option>
                        <option value="album">Album</option>
                        <option value="single">Single</option>
                        <option value="ep">Episodes</option>
                    </select>
                    <select value={genre} onChange={e => setGenre(e.target.value)}>
                        <option value="all">Genre</option>
                        <option value="Rock">Rock</option>
                        <option value="Pop">Pop</option>
                        <option value="Alternative">Alternative/Punk</option>
                        <option value="Heavy Metal">Heavy Metal</option>
                        <option value="Rap/Hip Hop">Rap/Hip Hop</option>
                    </select>
                    <select value={sort} onChange={e => setSort(e.target.value)}>
                        <option value="rank">Sort By</option>
                        <option value="rank">Newest</option>
                        <option value="title">Title</option>
                    </select>
                </div>
            </div>
            <div className="max-w-[1050px] mx-auto mt-8">
                <div className="grid grid-cols-5 gap-8 justify-items-center">
                    {filtered.map(entry => (
                        <Link
                            key={entry.id}
                            to={`/EntryPage/${entry.type}/${entry.id}`}
                            className="group"
                        >
                            <img
                                src={entry.cover_medium}
                                className="w-[140px] h-[140px] rounded shadow-md object-cover transition group-hover:scale-105"
                            />
                        </Link>
                    ))}
                </div>
            </div>
        </div>
    );
}