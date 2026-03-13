import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { api } from "../api/client";

function MomentFormPage() {
  const navigate = useNavigate();
  const { id } = useParams();
  const isEditMode = Boolean(id);

  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [date, setDate] = useState("");
  const [retainedPhotos, setRetainedPhotos] = useState([]);
  const [newPhotos, setNewPhotos] = useState([]);
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);
  const [loading, setLoading] = useState(isEditMode);

  useEffect(() => {
    if (!isEditMode) return;

    const loadOne = async () => {
      try {
        const response = await api.get(`/moments/${id}`);
        const item = response.data;
        setTitle(item.title || "");
        setDescription(item.description || "");
        setDate(
          item.date ? new Date(item.date).toISOString().slice(0, 10) : "",
        );
        setRetainedPhotos(item.photos || []);
      } catch (requestError) {
        setError(
          requestError.response?.data?.message || "Unable to load moment",
        );
      } finally {
        setLoading(false);
      }
    };

    loadOne();
  }, [id, isEditMode]);

  const onFileChange = (event) => {
    setNewPhotos(Array.from(event.target.files || []));
  };

  const removeRetainedPhoto = (photoUrl) => {
    setRetainedPhotos((previous) =>
      previous.filter((photo) => photo !== photoUrl),
    );
  };

  const onSubmit = async (event) => {
    event.preventDefault();
    setSaving(true);
    setError("");

    const formData = new FormData();
    formData.append("title", title);
    formData.append("description", description);
    formData.append("date", date);

    retainedPhotos.forEach((photo) => formData.append("retainedPhotos", photo));
    newPhotos.forEach((file) => formData.append("photos", file));

    try {
      if (isEditMode) {
        await api.put(`/moments/${id}`, formData);
      } else {
        await api.post("/moments", formData);
      }
      navigate("/moments");
    } catch (requestError) {
      setError(requestError.response?.data?.message || "Unable to save moment");
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <p className="mx-auto w-full max-w-[1120px] p-6">Loading moment...</p>
    );
  }

  return (
    <div className="flex min-h-screen w-full items-center justify-center p-4">
      <div className="w-full max-w-[760px] rounded-3xl border border-line bg-paper p-6 shadow-card max-md:p-4">
        <header className="mb-2 flex items-center justify-between gap-4 max-md:flex-col max-md:items-stretch">
          <div>
            <h1 className="m-0">{isEditMode ? "Edit Moment" : "Add Moment"}</h1>
            <p className="mt-1.5">
              Capture title, date, description, and photos.
            </p>
          </div>
          <Link to="/moments" className="btn-subtle">
            Back
          </Link>
        </header>

        <form className="mt-5 grid gap-3.5" onSubmit={onSubmit}>
          <label className="grid gap-2 font-bold text-ink-deep">
            Title
            <input
              className="field-control"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              required
            />
          </label>

          <label className="grid gap-2 font-bold text-ink-deep">
            Date
            <input
              className="field-control"
              type="date"
              value={date}
              onChange={(e) => setDate(e.target.value)}
              required
            />
          </label>

          <label className="grid gap-2 font-bold text-ink-deep">
            Description
            <textarea
              className="field-control resize-y"
              rows={5}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="What made this moment meaningful?"
            />
          </label>

          <label className="grid gap-2 font-bold text-ink-deep">
            Upload Photos
            <input
              className="field-control"
              type="file"
              accept="image/*"
              multiple
              onChange={onFileChange}
            />
          </label>

          {retainedPhotos.length > 0 && (
            <section>
              <h3 className="mb-2">Existing Photos</h3>
              <div className="mb-2 grid grid-cols-[repeat(auto-fill,minmax(110px,1fr))] gap-2">
                {retainedPhotos.map((photo) => (
                  <figure key={photo} className="m-0 grid gap-2">
                    <img
                      className="aspect-square w-full rounded-[10px] object-cover"
                      src={photo}
                      alt="Moment"
                    />
                    <button
                      type="button"
                      className="btn-danger"
                      onClick={() => removeRetainedPhoto(photo)}
                    >
                      Remove
                    </button>
                  </figure>
                ))}
              </div>
            </section>
          )}

          {newPhotos.length > 0 && (
            <section>
              <h3 className="mb-2">New Photos</h3>
              <ul className="m-0 list-disc pl-5">
                {newPhotos.map((file) => (
                  <li key={`${file.name}-${file.size}`}>{file.name}</li>
                ))}
              </ul>
            </section>
          )}

          {error && <p className="font-bold text-[#b80f1b]">{error}</p>}

          <button className="btn-primary" type="submit" disabled={saving}>
            {saving
              ? "Saving..."
              : isEditMode
                ? "Update Moment"
                : "Create Moment"}
          </button>
        </form>
      </div>
    </div>
  );
}

export default MomentFormPage;
