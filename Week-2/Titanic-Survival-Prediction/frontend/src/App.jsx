
import { useState } from "react";

function App() {
  const [form, setForm] = useState({
    Pclass: "3",
    Sex: "male",
    Age: "22",
    SibSp: "1",
    Parch: "0",
    Fare: "7.25",
    Embarked: "S",
  });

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
      const payload = {
        ...form,
        Pclass: Number(form.Pclass),
        Age: form.Age === "" ? null : Number(form.Age),
        SibSp: Number(form.SibSp),
        Parch: Number(form.Parch),
        Fare: form.Fare === "" ? null : Number(form.Fare),
        Embarked: form.Embarked || null,
      };

      const response = await fetch(
        "http://127.0.0.1:8001/predict",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify(payload),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error("Please check passenger details.");
      }

      if (!data.success) {
        throw new Error(data.error || "Prediction failed.");
      }

      setResult(data);
    } catch (err) {
      setError(
        err.message || "Unable to connect to backend."
      );
    } finally {
      setLoading(false);
    }
  };

  const inputClass =
    "w-full rounded-xl border border-slate-700 bg-slate-800 px-4 py-3 text-white outline-none focus:border-blue-500";

  const fields = [
    {
      name: "Pclass",
      label: "Passenger Class",
      options: ["1", "2", "3"],
    },
    {
      name: "Sex",
      label: "Gender",
      options: ["male", "female"],
    },
    {
      name: "Age",
      label: "Age",
      type: "number",
    },
    {
      name: "SibSp",
      label: "Siblings / Spouses",
      type: "number",
    },
    {
      name: "Parch",
      label: "Parents / Children",
      type: "number",
    },
    {
      name: "Fare",
      label: "Ticket Fare",
      type: "number",
    },
    {
      name: "Embarked",
      label: "Embarked Port",
      options: ["S", "C", "Q"],
    },
  ];

  return (
    <div className="min-h-screen bg-slate-950 text-white">

      <nav className="border-b border-white/10 px-6 py-5">
        <div className="mx-auto flex max-w-7xl justify-between">
          <h1 className="text-xl font-bold">
            <span className="text-blue-400">Titanic</span>Predict
          </h1>

          <span className="rounded-full bg-green-500/10 px-4 py-2 text-xs text-green-400">
            ● ML Model Active
          </span>
        </div>
      </nav>

      <main className="mx-auto max-w-6xl px-6 py-12">

        <div className="mb-10 text-center">
          <p className="mb-3 text-sm font-semibold uppercase tracking-widest text-blue-400">
            Machine Learning Classification
          </p>

          <h2 className="text-4xl font-extrabold md:text-5xl">
            Titanic Survival
            <span className="text-blue-400"> Prediction</span>
          </h2>

          <p className="mx-auto mt-4 max-w-xl text-slate-400">
            Enter passenger information to predict
            whether the passenger would have survived.
          </p>
        </div>

        <div className="grid items-start gap-8 lg:grid-cols-3">

          <section className="rounded-3xl border border-white/10 bg-slate-900 p-6 md:p-8 lg:col-span-2">

            <h3 className="mb-2 text-2xl font-bold">
              Passenger Information
            </h3>

            <p className="mb-8 text-sm text-slate-400">
              Enter the passenger details below.
            </p>

            <form onSubmit={handleSubmit}>

              <div className="grid gap-5 sm:grid-cols-2">

                {fields.map((field) => (
                  <label key={field.name}>
                    <span className="mb-2 block text-sm font-medium text-slate-300">
                      {field.label}
                    </span>

                    {field.options ? (
                      <select
                        name={field.name}
                        value={form[field.name]}
                        onChange={handleChange}
                        className={inputClass}
                      >
                        {field.options.map((option) => (
                          <option key={option} value={option}>
                            {option}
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
                        step={field.name === "Age" || field.name === "Fare" ? "any" : "1"}
                        required={field.name !== "Age" && field.name !== "Fare"}
                        className={inputClass}
                        placeholder={`Enter ${field.label}`}
                      />
                    )}
                  </label>
                ))}

              </div>

              {error && (
                <p className="mt-6 rounded-xl bg-red-500/10 p-4 text-sm text-red-400">
                  {error}
                </p>
              )}

              <button
                type="submit"
                disabled={loading}
                className="mt-8 w-full rounded-xl bg-blue-600 px-6 py-4 font-bold transition hover:bg-blue-500 disabled:opacity-50"
              >
                {loading ? "Predicting..." : "Predict Survival →"}
              </button>

            </form>
          </section>

          <aside className="rounded-3xl border border-white/10 bg-gradient-to-br from-blue-600/20 to-slate-900 p-7">

            <div className="mb-5 text-5xl">🚢</div>

            <h3 className="text-xl font-bold">
              Prediction Result
            </h3>

            <p className="mt-2 text-sm text-slate-400">
              Passenger survival prediction will appear here.
            </p>

            {result ? (
              <div className="mt-8 rounded-2xl border border-blue-400/30 bg-blue-500/10 p-5">

                <p className="text-sm text-blue-300">
                  Prediction Status
                </p>

                <h4 className={`mt-3 text-3xl font-extrabold ${
                  result.survived ? "text-green-400" : "text-red-400"
                }`}>
                  {result.status}
                </h4>

                <p className="mt-6 text-sm text-slate-400">
                  Survival Probability
                </p>

                <p className="mt-2 text-4xl font-bold">
                  {result.survival_probability}%
                </p>

                <div className="mt-4 h-2 overflow-hidden rounded-full bg-slate-700">
                  <div
                    className="h-full rounded-full bg-blue-500"
                    style={{
                      width: `${result.survival_probability}%`,
                    }}
                  />
                </div>

              </div>
            ) : (
              <div className="mt-8 rounded-2xl border border-dashed border-slate-600 p-8 text-center">
                <p className="text-sm text-slate-500">
                  Waiting for prediction...
                </p>
              </div>
            )}

            <div className="mt-8 border-t border-white/10 pt-6">

              <p className="font-semibold">
                Model Information
              </p>

              <div className="mt-4 flex justify-between text-sm">
                <span className="text-slate-400">Algorithm</span>
                <span>Logistic Regression</span>
              </div>

              <div className="mt-3 flex justify-between text-sm">
                <span className="text-slate-400">Accuracy</span>
                <span className="text-green-400">80.45%</span>
              </div>

              <div className="mt-3 flex justify-between text-sm">
                <span className="text-slate-400">Backend</span>
                <span className="text-green-400">FastAPI</span>
              </div>

            </div>

          </aside>
        </div>

        <footer className="mt-12 border-t border-white/10 py-6 text-center text-sm text-slate-500">
          Titanic Survival Prediction | Week 2 | ML & AI
        </footer>

      </main>
    </div>
  );
}

export default App;
