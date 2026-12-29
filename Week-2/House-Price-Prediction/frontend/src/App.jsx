
import { useState } from "react";

const initialForm = {
  area: "5000",
  bedrooms: "3",
  bathrooms: "2",
  stories: "2",
  mainroad: "yes",
  guestroom: "no",
  basement: "no",
  hotwaterheating: "no",
  airconditioning: "yes",
  parking: "1",
  prefarea: "yes",
  furnishingstatus: "semi-furnished",
};

const fields = [
  { name: "area", label: "Area (sq ft)", type: "number" },
  { name: "bedrooms", label: "Bedrooms", type: "number" },
  { name: "bathrooms", label: "Bathrooms", type: "number" },
  { name: "stories", label: "Stories", type: "number" },
  { name: "parking", label: "Parking spaces", type: "number" },
  { name: "mainroad", label: "Main Road", options: ["yes", "no"] },
  { name: "guestroom", label: "Guest Room", options: ["yes", "no"] },
  { name: "basement", label: "Basement", options: ["yes", "no"] },
  {
    name: "hotwaterheating",
    label: "Hot Water Heating",
    options: ["yes", "no"],
  },
  {
    name: "airconditioning",
    label: "Air Conditioning",
    options: ["yes", "no"],
  },
  { name: "prefarea", label: "Preferred Area", options: ["yes", "no"] },
  {
    name: "furnishingstatus",
    label: "Furnishing Status",
    options: ["furnished", "semi-furnished", "unfurnished"],
  },
];

function App() {
  const [form, setForm] = useState(initialForm);
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleChange = (e) => {
    setForm({
      ...form,
      [e.target.name]: e.target.value,
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    setLoading(true);
    setError("");
    setResult(null);

    try {
      if (Number(form.area) <= 0) {
        throw new Error("Area must be greater than zero.");
      }

      const payload = {
        ...form,
        area: Number(form.area),
        bedrooms: Number(form.bedrooms),
        bathrooms: Number(form.bathrooms),
        stories: Number(form.stories),
        parking: Number(form.parking),
      };

      const response = await fetch("http://127.0.0.1:8000/predict", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(payload),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          typeof data.detail === "string"
            ? data.detail
            : "Invalid input. Please check your house details."
        );
      }

      if (!data.success) {
        throw new Error(data.error || "Prediction failed.");
      }

      setResult(data.predicted_price);
    } catch (err) {
      setError(err.message || "Unable to connect to prediction server.");
    } finally {
      setLoading(false);
    }
  };

  const formatPrice = (price) =>
    new Intl.NumberFormat("en-IN", {
      maximumFractionDigits: 2,
    }).format(price);

  return (
    <div className="min-h-screen bg-slate-950 text-white">
      <nav className="border-b border-white/10 px-6 py-5">
        <div className="mx-auto flex max-w-7xl items-center justify-between">
          <h1 className="text-xl font-bold tracking-wide">
            <span className="text-blue-400">Home</span>Predict
          </h1>
          <span className="rounded-full border border-green-500/30 bg-green-500/10 px-4 py-2 text-xs text-green-400">
            ● ML Model Active
          </span>
        </div>
      </nav>

      <main className="mx-auto max-w-7xl px-6 py-12">
        <div className="mb-10 text-center">
          <p className="mb-3 text-sm font-semibold uppercase tracking-[0.3em] text-blue-400">
            Machine Learning Project
          </p>

          <h2 className="text-4xl font-extrabold md:text-5xl">
            House Price <span className="text-blue-400">Prediction</span>
          </h2>

          <p className="mx-auto mt-4 max-w-2xl text-slate-400">
            Enter your property details and let our Linear Regression
            model estimate the house price.
          </p>
        </div>

        <div className="grid items-start gap-8 lg:grid-cols-3">
          <section className="rounded-3xl border border-white/10 bg-slate-900 p-6 shadow-2xl lg:col-span-2 md:p-8">
            <h3 className="mb-2 text-2xl font-bold">
              Property Information
            </h3>

            <p className="mb-8 text-sm text-slate-400">
              Fill in the details below.
            </p>

            <form onSubmit={handleSubmit}>
              <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
                {fields.map((field) => (
                  <label key={field.name} className="block">
                    <span className="mb-2 block text-sm font-medium text-slate-300">
                      {field.label}
                    </span>

                    {field.options ? (
                      <select
                        name={field.name}
                        value={form[field.name]}
                        onChange={handleChange}
                        className="w-full rounded-xl border border-slate-700 bg-slate-800 px-4 py-3 text-white outline-none transition focus:border-blue-500"
                      >
                        {field.options.map((option) => (
                          <option key={option} value={option}>
                            {option.charAt(0).toUpperCase() + option.slice(1)}
                          </option>
                        ))}
                      </select>
                    ) : (
                      <input
                        type="number"
                        name={field.name}
                        value={form[field.name]}
                        onChange={handleChange}
                        min="0"
                        required
                        className="w-full rounded-xl border border-slate-700 bg-slate-800 px-4 py-3 text-white outline-none transition focus:border-blue-500"
                      />
                    )}
                  </label>
                ))}
              </div>

              {error && (
                <div className="mt-6 rounded-xl border border-red-500/30 bg-red-500/10 p-4 text-sm text-red-300">
                  {error}
                </div>
              )}

              <button
                type="submit"
                disabled={loading}
                className="mt-8 w-full rounded-xl bg-blue-600 px-6 py-4 font-bold text-white transition hover:bg-blue-500 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {loading ? "Predicting..." : "Predict House Price →"}
              </button>
            </form>
          </section>

          <aside className="rounded-3xl border border-white/10 bg-gradient-to-br from-blue-600/20 to-slate-900 p-7">
            <div className="mb-6 text-4xl">🏡</div>

            <h3 className="text-xl font-bold">Prediction Result</h3>

            <p className="mt-2 text-sm text-slate-400">
              Your estimated property value will appear here.
            </p>

            {result !== null ? (
              <div className="mt-8 rounded-2xl border border-blue-400/30 bg-blue-500/10 p-5">
                <p className="text-sm text-blue-300">
                  Estimated House Price
                </p>
                <p className="mt-3 break-all text-3xl font-extrabold text-white">
                  {formatPrice(result)}
                </p>
                <p className="mt-3 text-xs text-slate-400">
                  Price in the dataset's units.
                </p>
              </div>
            ) : (
              <div className="mt-8 rounded-2xl border border-dashed border-slate-600 p-8 text-center">
                <p className="text-sm text-slate-500">
                  Waiting for prediction...
                </p>
              </div>
            )}

            <div className="mt-8 border-t border-white/10 pt-6">
              <p className="text-sm font-semibold text-slate-300">
                Model Information
              </p>
              <div className="mt-4 flex justify-between text-sm">
                <span className="text-slate-400">Algorithm</span>
                <span>Linear Regression</span>
              </div>
              <div className="mt-3 flex justify-between text-sm">
                <span className="text-slate-400">R² Score</span>
                <span className="text-green-400">0.6529</span>
              </div>
              <div className="mt-3 flex justify-between text-sm">
                <span className="text-slate-400">Backend</span>
                <span className="text-green-400">FastAPI</span>
              </div>
            </div>
          </aside>
        </div>

        <footer className="mt-12 border-t border-white/10 py-6 text-center text-sm text-slate-500">
          House Price Prediction | Machine Learning & AI | Week 2
        </footer>
      </main>
    </div>
  );
}

export default App;
