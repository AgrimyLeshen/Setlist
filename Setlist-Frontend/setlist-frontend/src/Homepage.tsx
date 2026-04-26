import HomepageGalleryWidget from "./HomepageGalleryWidget";

function Homepage() {
  return (
    <>
      <div className="Homepage">
        <h1>Welcome to Setlist!</h1>
        <p>Discover and share unasked opinions about your favorite music.</p>
      </div>
      <HomepageGalleryWidget title="Top Albums this Week" items={[
        { src: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcRcJwA5D9sKuKkRqbxXLRCm3zbiEwSgs0ckOw&s", alt: "Gallery Item 1" },
        { src: "https://bulletformyvalentine.com/wp-content/uploads/sites/11019/2021/07/BULLET-FOR-MY-VALENTINE.jpg", alt: "Gallery Item 2" },
        { src: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcRcJwA5D9sKuKkRqbxXLRCm3zbiEwSgs0ckOw&s", alt: "Gallery Item 1" },
        { src: "https://bulletformyvalentine.com/wp-content/uploads/sites/11019/2021/07/BULLET-FOR-MY-VALENTINE.jpg", alt: "Gallery Item 2" },
        { src: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcRcJwA5D9sKuKkRqbxXLRCm3zbiEwSgs0ckOw&s", alt: "Gallery Item 1" },
        { src: "https://bulletformyvalentine.com/wp-content/uploads/sites/11019/2021/07/BULLET-FOR-MY-VALENTINE.jpg", alt: "Gallery Item 2" },
        { src: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcRcJwA5D9sKuKkRqbxXLRCm3zbiEwSgs0ckOw&s", alt: "Gallery Item 1" },
        { src: "https://bulletformyvalentine.com/wp-content/uploads/sites/11019/2021/07/BULLET-FOR-MY-VALENTINE.jpg", alt: "Gallery Item 2" },
        { src: "https://www.trivium.org/sites/g/files/g2000020551/files/2025-08/STRUCKDEAD_EP_updated.jpg", alt: "Gallery Item 3" }
      ]} />
      <HomepageGalleryWidget title="Popular with Friends" items={[
        { src: "https://www.impericon.com/cdn/shop/files/20240731_sempiternal_1.jpg?v=1722599859&width=894", alt: "Gallery Item 4" },
        { src: "https://m.media-amazon.com/images/I/71VQFsqlPJL._UF894,1000_QL80_.jpg", alt: "Gallery Item 5" },
        { src: "https://media1.jpc.de/image/w1155/front/0/8714092746228.jpg", alt: "Gallery Item 6" }
      ]} />
      <HomepageGalleryWidget title="New Releases" items={[
        { src: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQsH3ty40VXXuF1B00UiVjysjbB7Dao0SOfIw&s", alt: "Gallery Item 7" },
        { src: "https://upload.wikimedia.org/wikipedia/commons/a/a9/That%27s_the_Spirit.png", alt: "Gallery Item 8" },
        { src: "https://www.rocksound.tv/images/uploads/articles/Trivium_2021.jpg", alt: "Gallery Item 9" }
      ]} />
    </>
  );
}

export default Homepage