
import { useEffect, useState } from "react";

const API_URL = "http://127.0.0.1:8000";

function App() {
  const [form, setForm] = useState({
    Pclass: "3",
    Sex: "male",
    Age: "25",
    SibSp: "0",
    Parch: "0",
    Fare: "8.5",
    Embarked: "S",
  });

  const [result, setResult] = useState(null);
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  // Fetch prediction history
  const fetchHistory = async () => {
    try {
      const response = await fetch(`${API_URL}/history`);

      if (!response.ok) {
        throw new Error("Unable to fetch history");
      }

      const data = await response.json();
      setHistory(data);
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    fetchHistory();
  }, []);

  // Handle input changes
  const handleChange = (e) => {
    setForm({
      ...form,
      [e.target.name]: e.target.value,
    });
  };

  // Submit prediction
  const handleSubmit = async (e) => {
    e.preventDefault();

    setLoading(true);
    setError("");
    setResult(null);

    const payload = {
      Pclass: Number(form.Pclass),
      Sex: form.Sex,
      Age: form.Age === "" ? null : Number(form.Age),
      SibSp: Number(form.SibSp),
      Parch: Number(form.Parch),
      Fare: Number(form.Fare),
      Embarked: form.Embarked || null,
    };

    try {
      const response = await fetch(`${API_URL}/predict`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(payload),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.detail || "Prediction failed");
      }

      setResult(data);
      fetchHistory();

    } catch (err) {
      setError(err.message || "Backend connection failed");
    } finally {
      setLoading(false);
    }
  };

  const inputClass =
    "w-full mt-2 rounded-lg border border-slate-700 bg-slate-900 px-4 py-3 text-white outline-none focus:border-cyan-400";

  return (
    <div className="min-h-screen bg-slate-950 text-white">

      {/* Navbar */}
      <nav className="border-b border-slate-800 px-6 py-5">
        <div className="mx-auto flex max-w-7xl items-center justify-between">
          <h1 className="text-xl font-bold">
            <span className="text-cyan-400">Titanic</span> ML
          </h1>

          <span className="rounded-full bg-green-500/10 px-4 py-2 text-sm text-green-400">
            ● ML API Connected
          </span>
        </div>
      </nav>

      <main className="mx-auto max-w-7xl px-6 py-10">

        {/* Header */}
        <div className="mb-10">
          <p className="mb-2 text-sm font-semibold uppercase tracking-widest text-cyan-400">
            Machine Learning Project
          </p>

          <h2 className="text-3xl font-bold md:text-4xl">
            Titanic Survival Prediction
          </h2>

          <p className="mt-3 text-slate-400">
            Enter passenger details to predict survival probability.
          </p>
        </div>

        <div className="grid gap-8 lg:grid-cols-2">

          {/* Prediction Form */}
          <section className="rounded-2xl border border-slate-800 bg-slate-900 p-6">
            <h3 className="mb-6 text-xl font-semibold">
              Passenger Details
            </h3>

            <form onSubmit={handleSubmit} className="space-y-5">

              <div className="grid grid-cols-2 gap-4">

                <div>
                  <label className="text-sm text-slate-300">
                    Passenger Class
                  </label>
                  <select
                    name="Pclass"
                    value={form.Pclass}
                    onChange={handleChange}
                    className={inputClass}
                  >
                    <option value="1">First Class</option>
                    <option value="2">Second Class</option>
                    <option value="3">Third Class</option>
                  </select>
                </div>

                <div>
                  <label className="text-sm text-slate-300">
                    Gender
                  </label>
                  <select
                    name="Sex"
                    value={form.Sex}
                    onChange={handleChange}
                    className={inputClass}
                  >
                    <option value="male">Male</option>
                    <option value="female">Female</option>
                  </select>
                </div>

                <div>
                  <label className="text-sm text-slate-300">
                    Age
                  </label>
                  <input
                    type="number"
                    name="Age"
                    value={form.Age}
                    onChange={handleChange}
                    min="0"
                    max="100"
                    placeholder="Enter age"
                    className={inputClass}
                  />
                </div>

                <div>
                  <label className="text-sm text-slate-300">
                    Ticket Fare
                  </label>
                  <input
                    type="number"
                    name="Fare"
                    value={form.Fare}
                    onChange={handleChange}
                    min="0"
                    step="0.01"
                    className={inputClass}
                  />
                </div>

                <div>
                  <label className="text-sm text-slate-300">
                    Siblings / Spouses
                  </label>
                  <input
                    type="number"
                    name="SibSp"
                    value={form.SibSp}
                    onChange={handleChange}
                    min="0"
                    className={inputClass}
                  />
                </div>

                <div>
                  <label className="text-sm text-slate-300">
                    Parents / Children
                  </label>
                  <input
                    type="number"
                    name="Parch"
                    value={form.Parch}
                    onChange={handleChange}
                    min="0"
                    className={inputClass}
                  />
                </div>

              </div>

              <div>
                <label className="text-sm text-slate-300">
                  Embarkation Port
                </label>
                <select
                  name="Embarked"
                  value={form.Embarked}
                  onChange={handleChange}
                  className={inputClass}
                >
                  <option value="S">Southampton (S)</option>
                  <option value="C">Cherbourg (C)</option>
                  <option value="Q">Queenstown (Q)</option>
                  <option value="">Unknown</option>
                </select>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full rounded-lg bg-cyan-500 py-3 font-bold text-slate-950 transition hover:bg-cyan-400 disabled:opacity-50"
              >
                {loading ? "Predicting..." : "Predict Survival"}
              </button>

              {error && (
                <p className="text-sm text-red-400">{error}</p>
              )}

            </form>
          </section>

          {/* Prediction Result */}
          <section className="rounded-2xl border border-slate-800 bg-slate-900 p-6">

            <h3 className="mb-6 text-xl font-semibold">
              Prediction Result
            </h3>

            {!result ? (
              <div className="flex min-h-72 flex-col items-center justify-center text-center">
                <div className="mb-4 text-5xl">🚢</div>
                <p className="text-slate-400">
                  Enter passenger details and click Predict Survival.
                </p>
              </div>
            ) : (
              <div className="flex min-h-72 flex-col justify-center">

                <div className="mb-6 text-center">
                  <p className="text-sm text-slate-400">
                    Passenger #{result.id}
                  </p>

                  <h2
                    className={`mt-3 text-4xl font-bold ${
                      result.prediction === 1
                        ? "text-green-400"
                        : "text-red-400"
                    }`}
                  >
                    {result.result}
                  </h2>
                </div>

                <div className="rounded-xl bg-slate-800 p-5">
                  <div className="mb-3 flex justify-between">
                    <span className="text-slate-300">
                      Survival Probability
                    </span>

                    <span className="font-bold text-cyan-400">
                      {result.survival_probability}%
                    </span>
                  </div>

                  <div className="h-3 overflow-hidden rounded-full bg-slate-700">
                    <div
                      className="h-full rounded-full bg-cyan-400"
                      style={{
                        width: `${result.survival_probability}%`,
                      }}
                    />
                  </div>
                </div>

                <p className="mt-5 text-center text-sm text-slate-400">
                  Prediction saved successfully in MySQL database.
                </p>

              </div>
            )}
          </section>

        </div>

        {/* History */}
        <section className="mt-10 rounded-2xl border border-slate-800 bg-slate-900 p-6">

          <div className="mb-6 flex items-center justify-between">
            <div>
              <h3 className="text-xl font-semibold">
                Prediction History
              </h3>
              <p className="mt-1 text-sm text-slate-400">
                Recent passenger predictions from MySQL
              </p>
            </div>

            <button
              onClick={fetchHistory}
              className="rounded-lg border border-slate-700 px-4 py-2 text-sm hover:bg-slate-800"
            >
              Refresh
            </button>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full min-w-[600px] text-left text-sm">

              <thead className="border-b border-slate-700 text-slate-400">
                <tr>
                  <th className="p-4">ID</th>
                  <th className="p-4">Class</th>
                  <th className="p-4">Gender</th>
                  <th className="p-4">Age</th>
                  <th className="p-4">Prediction</th>
                  <th className="p-4">Probability</th>
                </tr>
              </thead>

              <tbody>
                {history.length === 0 ? (
                  <tr>
                    <td colSpan="6" className="p-6 text-center text-slate-400">
                      No prediction history found.
                    </td>
                  </tr>
                ) : (
                  history.map((item) => (
                    <tr
                      key={item.id}
                      className="border-b border-slate-800 hover:bg-slate-800/50"
                    >
                      <td className="p-4">{item.id}</td>
                      <td className="p-4">{item.pclass}</td>
                      <td className="p-4 capitalize">{item.sex}</td>
                      <td className="p-4">{item.age ?? "N/A"}</td>

                      <td className="p-4">
                        <span
                          className={
                            item.survived === 1
                              ? "text-green-400"
                              : "text-red-400"
                          }
                        >
                          {item.result}
                        </span>
                      </td>

                      <td className="p-4 text-cyan-400">
                        {(item.probability * 100).toFixed(2)}%
                      </td>
                    </tr>
                  ))
                )}
              </tbody>

            </table>
          </div>

        </section>

      </main>

      <footer className="border-t border-slate-800 px-6 py-6 text-center text-sm text-slate-500">
        Titanic Survival Prediction | React + FastAPI + MySQL + Scikit-learn
      </footer>

    </div>
  );
}

export default App;
