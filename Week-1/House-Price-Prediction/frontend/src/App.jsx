
import { useEffect, useState } from "react";

function App() {
  const [area, setArea] = useState("");
  const [price, setPrice] = useState(null);
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const API = "http://127.0.0.1:8000";

  const fetchHistory = async () => {
    try {
      const response = await fetch(`${API}/history`);
      if (!response.ok) throw new Error("History fetch failed");

      const data = await response.json();
      setHistory(data.history);
    } catch (err) {
      setError("Unable to load prediction history.");
    }
  };

  useEffect(() => {
    fetchHistory();
  }, []);

  const predictPrice = async () => {
    if (!area || Number(area) <= 0) {
      setError("Enter a valid house area.");
      return;
    }

    setLoading(true);
    setError("");
    setPrice(null);

    try {
      const response = await fetch(`${API}/predict`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ area_sqft: Number(area) }),
      });

      if (!response.ok) throw new Error("Prediction failed");

      const data = await response.json();
      setPrice(data.predicted_price_lakhs);

      await fetchHistory();
    } catch (err) {
      setError("Prediction failed. Check backend connection.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 text-white">
      <nav className="px-8 py-6 border-b border-slate-800">
        <h1 className="text-2xl font-bold text-cyan-400">
          HousePrice AI
        </h1>
      </nav>

      <main className="max-w-5xl mx-auto px-6 py-12">
        <div className="text-center mb-10">
          <h2 className="text-4xl font-bold mb-3">
            House Price Prediction
          </h2>
          <p className="text-slate-400">
            Predict house prices using Machine Learning.
          </p>
        </div>

        <div className="max-w-xl mx-auto bg-slate-900 border border-slate-800 rounded-2xl p-8">
          <label className="block mb-3 text-slate-300">
            House Area (sq ft)
          </label>

          <input
            type="number"
            min="1"
            value={area}
            onChange={(e) => setArea(e.target.value)}
            placeholder="Enter area e.g. 3000"
            className="w-full bg-slate-800 border border-slate-700 rounded-xl px-4 py-4 outline-none focus:border-cyan-400"
          />

          <button
            onClick={predictPrice}
            disabled={loading}
            className="w-full mt-6 bg-cyan-500 hover:bg-cyan-400 disabled:opacity-50 text-slate-950 font-bold py-4 rounded-xl"
          >
            {loading ? "Predicting..." : "Predict House Price"}
          </button>

          {error && (
            <p className="text-red-400 mt-4">{error}</p>
          )}

          {price !== null && (
            <div className="mt-8 p-6 bg-slate-800 rounded-xl text-center">
              <p className="text-slate-400 mb-2">
                Estimated House Price
              </p>
              <h3 className="text-4xl font-bold text-cyan-400">
                ₹{price} Lakhs
              </h3>
            </div>
          )}
        </div>

        <section className="mt-12">
          <div className="flex justify-between items-center mb-5">
            <h3 className="text-2xl font-bold">
              Prediction History
            </h3>

            <button
              onClick={fetchHistory}
              className="text-cyan-400 hover:text-cyan-300"
            >
              Refresh
            </button>
          </div>

          <div className="overflow-x-auto bg-slate-900 border border-slate-800 rounded-xl">
            <table className="w-full text-left">
              <thead className="text-slate-400 border-b border-slate-700">
                <tr>
                  <th className="p-4">Area (sq ft)</th>
                  <th className="p-4">Predicted Price</th>
                  <th className="p-4">Date</th>
                </tr>
              </thead>

              <tbody>
                {history.map((item) => (
                  <tr key={item.id} className="border-b border-slate-800">
                    <td className="p-4">{item.area_sqft}</td>
                    <td className="p-4 text-cyan-400 font-semibold">
                      ₹{item.predicted_price_lakhs} Lakhs
                    </td>
                    <td className="p-4 text-slate-400">
                      {new Date(item.created_at).toLocaleString()}
                    </td>
                  </tr>
                ))}

                {history.length === 0 && (
                  <tr>
                    <td colSpan="3" className="p-6 text-center text-slate-400">
                      No prediction history found.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </section>
      </main>
    </div>
  );
}

export default App;
