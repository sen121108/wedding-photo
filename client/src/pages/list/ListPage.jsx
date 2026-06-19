import ImageUpload from "../../components/ImageUpload";
import PhotoGrid from "../../components/PhotoGrid";
import LikeRanking from "../../components/LikeRanking";

function ListPage({ photos, onUpload, onPhotoClick, onDelete, onLike, isAdmin, pendingLikes }) {
  return (
    <section className="list-page-card">
      {/* Show top-3 like ranking when NOT on the list tab */}
      <LikeRanking photos={photos} onPhotoClick={onPhotoClick} />
      <ImageUpload onUpload={onUpload} />

      <div className="list-description">
        <h2>写真をシェアする</h2>
        <p>会場のみんなと写真を共有しましょう。アップした写真はいいねで評価されます。</p>
      </div>


      <PhotoGrid
        photos={photos}
        onPhotoClick={onPhotoClick}
        onDelete={onDelete}
  onLike={onLike}
  pendingLikes={pendingLikes}
        isAdmin={isAdmin}
      />
    </section>
  );
}

export default ListPage;
