import { Link } from "react-router-dom";

function MomentCard({ item, onDelete }) {
  const date = new Date(item.date).toLocaleDateString();
  const coverPhoto = item.photos?.[0] || "";

  return (
    <article className="grid gap-2.5 rounded-2xl border border-line bg-white/85 p-4 backdrop-blur">
      {coverPhoto && (
        <img
          className="aspect-[16/9] w-full rounded-xl object-cover"
          src={coverPhoto}
          alt={item.title}
          loading="lazy"
        />
      )}
      <h3 className="m-0">{item.title}</h3>
      <p>{item.description}</p>
      <p className="font-bold text-ink-deep">{date}</p>
      <footer className="mt-1.5 flex gap-2.5">
        <Link to={`/moments/${item._id}/edit`} className="btn-subtle">
          Edit
        </Link>
        <button
          type="button"
          className="btn-danger"
          onClick={() => onDelete(item._id)}
        >
          Delete
        </button>
      </footer>
    </article>
  );
}

export default MomentCard;
