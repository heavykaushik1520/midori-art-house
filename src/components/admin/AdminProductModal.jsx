import { useState, useEffect } from "react";
import { X } from "lucide-react";
import { productAPI } from "../../utils/api";
import toast from "react-hot-toast";
import ReactQuill from "react-quill-new";
import "react-quill-new/dist/quill.snow.css";

const AdminProductModal = ({ productType, item, onClose }) => {
  const isEditing = !!item;
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    title: "",
    description: "",
    price: "",
    medium: "",
    size: "",
    careInstructions: "",
  });
  const [thumbnailImage, setThumbnailImage] = useState(null);
  const [images, setImages] = useState([]);

  useEffect(() => {
    if (item) {
      setFormData({
        title: item.title || "",
        description: item.description || "",
        price:
          item.price != null && item.price !== "" ? String(item.price) : "0",
        medium: item.medium || "",
        size: item.size || "",
        careInstructions: item.careInstructions || "",
      });
    }
  }, [item]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleThumbnailChange = (e) => {
    setThumbnailImage(e.target.files[0]);
  };

  const handleImagesChange = (e) => {
    setImages(Array.from(e.target.files));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!formData.price || parseFloat(formData.price) <= 0) {
    return toast.error("Please enter a valid price greater than zero");
  }

    try {
      setLoading(true);

      const formDataToSend = new FormData();
      formDataToSend.append("title", formData.title);
      formDataToSend.append("description", formData.description);
      formDataToSend.append('price', formData.price);

      if (productType === "painting") {
        if (formData.medium) formDataToSend.append("medium", formData.medium);
        if (formData.size) formDataToSend.append("size", formData.size);
      }

      if (productType === "jewellery" || productType === "keyHolder") {
        formDataToSend.append("careInstructions", formData.careInstructions);
      }

      if (thumbnailImage) {
        formDataToSend.append("thumbnailImage", thumbnailImage);
      }

      images.forEach((image) => {
        formDataToSend.append("images", image);
      });

      if (isEditing) {
        const updateMethod = {
          painting: productAPI.updatePainting,
          jewellery: productAPI.updatejewellery,
          craft: productAPI.updateCraft,
          keyHolder: productAPI.updateKeyHolder,
        }[productType];

        if (updateMethod) {
          await updateMethod(item.id, formDataToSend);
          toast.success("Item updated successfully");
        } else {
          throw new Error("Invalid product type");
        }
      } else {
        const createMethod = {
          painting: productAPI.createPainting,
          jewellery: productAPI.createjewellery,
          craft: productAPI.createCraft,
          keyHolder: productAPI.createKeyHolder,
        }[productType];

        if (createMethod) {
          await createMethod(formDataToSend);
          toast.success("Item created successfully");
        } else {
          throw new Error("Invalid product type");
        }
      }

      onClose();
    } catch (error) {
      toast.error(error.response?.data?.message || "Failed to save item");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-xl shadow-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
        <div className="sticky top-0 bg-white border-b p-6 flex items-center justify-between">
          <h2 className="text-2xl font-bold text-gray-900">
            {isEditing ? "Edit" : "Add"}{" "}
            {productType.charAt(0).toUpperCase() + productType.slice(1)}
          </h2>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600"
          >
            <X size={24} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-6">
          <div>
            <label className="block text-sm font-semibold mb-2">Title *</label>
            <input
              type="text"
              name="title"
              value={formData.title}
              onChange={handleChange}
              className="input-field"
              required
            />
          </div>

          <div>
            <label className="block text-sm font-semibold mb-2">
              Description *
            </label>
            <ReactQuill
              theme="snow"
              value={formData.description}
              onChange={(value) =>
                setFormData((prev) => ({
                  ...prev,
                  description: value,
                }))
              }
              className="bg-white rounded-lg"
            />
          </div>

          <div>
            <label className="block text-sm font-semibold mb-2">
              Price (₹) *
            </label>
            <input
              type="number"
              name="price"
              value={formData.price}
              onChange={handleChange}
              placeholder="Enter product price"
              className="input-field [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
              required
              min="1"
              step="0.01"
            />
          </div>

          {productType === "painting" && (
            <>
              <div>
                <label className="block text-sm font-semibold mb-2">
                  Medium
                </label>
                <input
                  type="text"
                  name="medium"
                  value={formData.medium}
                  onChange={handleChange}
                  className="input-field"
                />
              </div>
              <div>
                <label className="block text-sm font-semibold mb-2">Size</label>
                <input
                  type="text"
                  name="size"
                  value={formData.size}
                  onChange={handleChange}
                  className="input-field"
                />
              </div>
            </>
          )}

          {(productType === "jewellery" || productType === "keyHolder") && (
            <div>
              <label className="block text-sm font-semibold mb-2">
                Care Instructions *
              </label>
              <textarea
                name="careInstructions"
                value={formData.careInstructions}
                onChange={handleChange}
                rows={4}
                className="input-field"
                required
              />
            </div>
          )}

          <div>
            <label className="block text-sm font-semibold mb-2">
              Thumbnail Image {!isEditing && "*"}
            </label>
            <input
              type="file"
              accept="image/*"
              onChange={handleThumbnailChange}
              className="input-field"
              required={!isEditing}
            />
          </div>

          <div>
            <label className="block text-sm font-semibold mb-2">
              Gallery Images (Multiple) {!isEditing && "*"}
            </label>
            <input
              type="file"
              accept="image/*"
              multiple
              onChange={handleImagesChange}
              className="input-field"
              required={!isEditing}
            />
            <p className="text-sm text-gray-500 mt-1">
              Select multiple images (at least 1 required)
            </p>
          </div>

          <div className="flex gap-4 pt-4">
            <button
              type="submit"
              disabled={loading}
              className="btn-primary flex-1"
            >
              {loading ? "Saving..." : isEditing ? "Update" : "Create"}
            </button>
            <button type="button" onClick={onClose} className="btn-secondary">
              Cancel
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default AdminProductModal;
