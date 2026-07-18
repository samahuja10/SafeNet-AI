import { useState } from "react";
import axios from "axios";
import UploadBox from "../components/UploadBox";
import Modal from "../components/Modal";
import { validateFraudReport } from "../utils/validators";
import { useApp } from "../context/AppContext";
import CustomSelect from "../components/ui/CustomSelect";

export default function FraudReport() {
  const { showToast } = useApp();


  const [form, setForm] = useState({
    reportType: "",
    title: "",
    description: "",
    location: "",
    phoneNumber: "",
    amountLost: "",
    image: null,
    audio: null,
  });

  const [errors, setErrors] = useState({});
  const [open, setOpen] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();

    const validation = validateFraudReport(form);
    setErrors(validation);

    if (Object.keys(validation).length) return;

    try {
      const token = localStorage.getItem("token");

      const endpoint = "http://localhost:5000/api/reports";

      const hasImage = Boolean(form.image);

      let response;

      if (hasImage) {
        const fd = new FormData();

        fd.append("title", form.title);
        fd.append("description", form.description);
        fd.append("scamType", form.reportType);
        fd.append("location", form.location);
        fd.append("phoneNumber", form.phoneNumber);
        fd.append("amountLost", form.amountLost || 0);
        fd.append("image", form.image);

        response = await axios.post(endpoint, fd, {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });
      } else {
        response = await axios.post(
          endpoint,
          {
            title: form.title,
            description: form.description,
            scamType: form.reportType,
            location: form.location,
            phoneNumber: form.phoneNumber,
            amountLost: form.amountLost || 0,
            screenshot: "",
          },
          {
            headers: {
              Authorization: `Bearer ${token}`,
            },
          }
        );
      }

      console.log(response.data);

      setForm({
        reportType: "",
        title: "",
        description: "",
        location: "",
        phoneNumber: "",
        amountLost: "",
        image: null,
        audio: null,
      });

      setOpen(true);
      showToast("Report Submitted Successfully");
    } catch (error) {
      console.log(error);

      showToast(
        error.response?.data?.message || "Something went wrong",
        "error"
      );
    }
  };

  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-bold">Fraud Report Portal</h1>

      <form
        onSubmit={handleSubmit}
        className="glass rounded-2xl p-6 space-y-4"
      >
        <CustomSelect
          className="input"
          value={form.reportType}
          name="reportType"
          onChange={(e) =>
            setForm({
              ...form,
              reportType: e.target.value,
            })
          }
          placeholder="Select Report Type"
          options={[
            { value: "", label: "Select Report Type" },
            { value: "UPI Fraud", label: "UPI Fraud" },
            { value: "Bank Fraud", label: "Bank Fraud" },
            { value: "OTP Scam", label: "OTP Scam" },
            { value: "Investment Scam", label: "Investment Scam" },
            { value: "Fake Job", label: "Fake Job" },
            { value: "Fake Website", label: "Fake Website" },
            { value: "Other", label: "Other" },
          ]}
          getOptionValue={(opt) => opt.value}
          getOptionLabel={(opt) => opt.label}
        />




        {errors.reportType && (
          <p className="text-red-500">{errors.reportType}</p>
        )}

        <input
          className="input"
          placeholder="Title"
          value={form.title}
          onChange={(e) =>
            setForm({
              ...form,
              title: e.target.value,
            })
          }
        />

        {errors.title && (
          <p className="text-red-500">{errors.title}</p>
        )}

        <textarea
          className="input min-h-32"
          placeholder="Description"
          value={form.description}
          onChange={(e) =>
            setForm({
              ...form,
              description: e.target.value,
            })
          }
        />

        {errors.description && (
          <p className="text-red-500">{errors.description}</p>
        )}

        <input
          className="input"
          placeholder="Location"
          value={form.location}
          onChange={(e) =>
            setForm({
              ...form,
              location: e.target.value,
            })
          }
        />

        {errors.location && (
          <p className="text-red-500">{errors.location}</p>
        )}

        <div className="grid gap-4 md:grid-cols-2">
          <div>
            <input
              className="input"
              type="tel"
              placeholder="Phone Number"
              value={form.phoneNumber}
              onChange={(e) =>
                setForm({
                  ...form,
                  phoneNumber: e.target.value,
                })
              }
            />
            {errors.phoneNumber && (
              <p className="text-red-500">{errors.phoneNumber}</p>
            )}
          </div>

          <div>
            <input
              className="input"
              type="number"
              min="0"
              placeholder="Amount Lost (₹)"
              value={form.amountLost}
              onChange={(e) =>
                setForm({
                  ...form,
                  amountLost: e.target.value,
                })
              }
            />
            {errors.amountLost && (
              <p className="text-red-500">{errors.amountLost}</p>
            )}
          </div>
        </div>

        <div className="grid gap-4 md:grid-cols-2">
          <UploadBox
            label="Upload Image"
            accept="image/*"
            onFileChange={(file) =>
              setForm({
                ...form,
                image: file,
              })
            }
          />

          <UploadBox
            label="Upload Audio"
            accept="audio/*"
            onFileChange={(file) =>
              setForm({
                ...form,
                audio: file,
              })
            }
          />
        </div>

        <button type="submit" className="btn-primary">
          Submit Report
        </button>
      </form>

      <Modal
        isOpen={open}
        onClose={() => setOpen(false)}
        title="Report Submitted"
      >
        <p>Your report has been submitted successfully.</p>
      </Modal>
    </div>
  );
}