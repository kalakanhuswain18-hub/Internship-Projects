
import { useEffect, useState } from "react";

const API_URL = "http://127.0.0.1:8000";

const initialForm = {
  sepal_length: "5.1",
  sepal_width: "3.5",
  petal_length: "1.4",
  petal_width: "0.2",
};

function App() {

  // ==========================================
  // 1. REACT STATES
  // ==========================================

  const [form, setForm] = useState(initialForm);

  const [result, setResult] = useState(null);

  const [history, setHistory] = useState([]);

  const [apiStatus, setApiStatus] = useState("Checking...");

  const [loading, setLoading] = useState(false);

  const [error, setError] = useState("");


  // ==========================================
  // 2. INPUT FIELDS
  // ==========================================

  const fields = [

    {
      name: "sepal_length",
      label: "Sepal Length",
      description: "Length of the sepal in cm",
    },

    {
      name: "sepal_width",
      label: "Sepal Width",
      description: "Width of the sepal in cm",
    },

    {
      name: "petal_length",
      label: "Petal Length",
      description: "Length of the petal in cm",
    },

    {
      name: "petal_width",
      label: "Petal Width",
      description: "Width of the petal in cm",
    },

  ];


  // ==========================================
  // 3. LOAD DASHBOARD DATA
  // ==========================================

  useEffect(() => {

    async function loadDashboard() {

      try {

        const healthResponse = await fetch(
          `${API_URL}/health`
        );

        if (!healthResponse.ok) {

          throw new Error("Backend connection failed");

        }

        setApiStatus("Connected");

        const historyResponse = await fetch(
          `${API_URL}/history`
        );

        if (!historyResponse.ok) {

          throw new Error("Unable to load history");

        }

        const historyData = await historyResponse.json();

        setHistory(historyData.history || []);

      } catch (err) {

        setApiStatus("Offline");

        setError(err.message);

      }

    }

    loadDashboard();

  }, []);


  // ==========================================
  // 4. HANDLE INPUT CHANGE
  // ==========================================

  function handleChange(event) {

    const { name, value } = event.target;

    setForm(previous => ({

      ...previous,

      [name]: value,

    }));

  }


  // ==========================================
  // 5. REFRESH HISTORY
  // ==========================================

  async function refreshHistory() {

    const response = await fetch(
      `${API_URL}/history`
    );

    if (!response.ok) {

      throw new Error("Failed to refresh prediction history");

    }

    const data = await response.json();

    setHistory(data.history || []);

  }


  // ==========================================
  // 6. HANDLE ML PREDICTION
  // ==========================================

  async function handlePrediction(event) {

    event.preventDefault();

    setLoading(true);

    setError("");

    setResult(null);

    try {

      const payload = {

        sepal_length: Number(form.sepal_length),

        sepal_width: Number(form.sepal_width),

        petal_length: Number(form.petal_length),

        petal_width: Number(form.petal_width),

      };

      const response = await fetch(
        `${API_URL}/predict`,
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

        throw new Error(
          typeof data.detail === "string"
            ? data.detail
            : "Prediction failed"
        );

      }

      setResult(data);

      await refreshHistory();

    } catch (err) {

      setError(err.message);

    } finally {

      setLoading(false);

    }

  }


  // ==========================================
  // 7. DASHBOARD UI
  // ==========================================

  return (

    <main className="min-h-screen bg-slate-950 text-white p-5 md:p-10">

      <div className="max-w-7xl mx-auto">


        {/* HEADER */}

        <header className="flex flex-col md:flex-row md:items-center md:justify-between gap-5">

          <div>

            <p className="text-sm text-blue-400 font-semibold tracking-widest">

              MACHINE LEARNING PROJECT · WEEK 03

            </p>

            <h1 className="text-3xl md:text-4xl font-bold mt-3">

              Iris Flower Clustering

            </h1>

            <p className="text-slate-400 mt-2">

              Unsupervised Machine Learning Dashboard

            </p>

          </div>

          <div className="flex items-center gap-3 bg-slate-900 border border-slate-800 rounded-full px-5 py-3 w-fit">

            <span
              className={`w-3 h-3 rounded-full ${
                apiStatus === "Connected"
                  ? "bg-green-400"
                  : "bg-red-400"
              }`}
            />

            <span className="text-sm text-slate-300">

              API: {apiStatus}

            </span>

          </div>

        </header>


        {/* STATISTICS CARDS */}

        <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 mt-10">

          {[

            {
              title: "Total Dataset",
              value: "150",
              subtitle: "Flower records",
            },

            {
              title: "ML Algorithm",
              value: "K-Means",
              subtitle: "Unsupervised learning",
            },

            {
              title: "Total Clusters",
              value: "03",
              subtitle: "Predicted groups",
            },

            {
              title: "Predictions",
              value: history.length,
              subtitle: "Saved in MySQL",
            },

          ].map(item => (

            <div
              key={item.title}
              className="bg-slate-900 border border-slate-800 rounded-xl p-6"
            >

              <p className="text-slate-400">

                {item.title}

              </p>

              <h2 className="text-3xl font-bold mt-3">

                {item.value}

              </h2>

              <p className="text-sm text-slate-500 mt-2">

                {item.subtitle}

              </p>

            </div>

          ))}

        </section>


        {/* PREDICTION SECTION */}

        <section className="grid grid-cols-1 lg:grid-cols-3 gap-6 mt-8">


          {/* FLOWER INPUT FORM */}

          <div className="lg:col-span-2 bg-slate-900 border border-slate-800 rounded-xl p-6 md:p-8">

            <h2 className="text-xl font-semibold">

              Flower Measurements

            </h2>

            <p className="text-slate-400 text-sm mt-2">

              Enter the four flower measurements to predict its cluster.

            </p>


            <form onSubmit={handlePrediction}>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 mt-7">

                {fields.map(field => (

                  <div key={field.name}>

                    <label
                      htmlFor={field.name}
                      className="block text-sm font-medium mb-2"
                    >

                      {field.label} (cm)

                    </label>

                    <input

                      id={field.name}

                      name={field.name}

                      type="number"

                      step="any"

                      min="0.01"

                      required

                      value={form[field.name]}

                      onChange={handleChange}

                      className="w-full bg-slate-950 border border-slate-700 rounded-lg px-4 py-3 outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500"

                    />

                    <p className="text-xs text-slate-500 mt-2">

                      {field.description}

                    </p>

                  </div>

                ))}

              </div>


              <button

                type="submit"

                disabled={loading || apiStatus !== "Connected"}

                className="mt-8 w-full sm:w-auto bg-blue-600 hover:bg-blue-700 disabled:bg-blue-900 disabled:cursor-not-allowed px-7 py-3 rounded-lg font-semibold transition"

              >

                {loading ? "Predicting..." : "Run ML Prediction"}

              </button>

            </form>


            {/* ERROR MESSAGE */}

            {error && (

              <div className="mt-5 p-4 rounded-lg bg-red-950 border border-red-800 text-red-300">

                {error}

              </div>

            )}

          </div>


          {/* PREDICTION RESULT */}

          <div className="bg-slate-900 border border-slate-800 rounded-xl p-6 md:p-8">

            <h2 className="text-xl font-semibold">

              Prediction Result

            </h2>

            <p className="text-slate-400 text-sm mt-2">

              ML model prediction will appear here.

            </p>


            {result ? (

              <div className="mt-7">


                {/* PREDICTED CLUSTER */}

                <div className="bg-blue-950 border border-blue-800 rounded-xl p-6">

                  <p className="text-blue-300 text-sm">

                    Predicted Cluster

                  </p>

                  <h3 className="text-5xl font-bold mt-3">

                    {result.predicted_cluster}

                  </h3>

                  <p className="text-blue-200 mt-3 text-sm">

                    {result.message}

                  </p>

                </div>


                {/* LIKELY FLOWER SPECIES */}

                <div className="mt-4 bg-emerald-950 border border-emerald-800 rounded-xl p-6">

                  <p className="text-emerald-300 text-sm">

                    Likely Flower Species

                  </p>

                  <h3 className="text-3xl font-bold mt-3 text-white">

                    {result.likely_species}

                  </h3>

                  <p className="text-emerald-200 text-sm mt-3">

                    Cluster majority share:{" "}

                    {result.majority_species_share_percent}%

                  </p>

                </div>


                {/* SPECIES DISTRIBUTION */}

                <div className="mt-5">

                  <h3 className="font-semibold text-sm">

                    Cluster Species Distribution

                  </h3>

                  <div className="mt-3 space-y-3">

                    {Object.entries(
                      result.species_distribution || {}
                    ).map(([species, count]) => (

                      <div
                        key={species}
                        className="flex justify-between text-sm border-b border-slate-800 pb-2"
                      >

                        <span className="text-slate-400 capitalize">

                          Iris {species}

                        </span>

                        <span className="font-semibold">

                          {count} flowers

                        </span>

                      </div>

                    ))}

                  </div>

                </div>


                {/* CLUSTER CENTER */}

                <div className="mt-6">

                  <h3 className="font-semibold text-sm mb-3">

                    Cluster Center

                  </h3>

                  {Object.entries(result.cluster_center).map(
                    ([key, value]) => (

                      <div
                        key={key}
                        className="flex justify-between text-sm border-b border-slate-800 py-3"
                      >

                        <span className="text-slate-400 capitalize">

                          {key.replaceAll("_", " ")}

                        </span>

                        <span>

                          {value} cm

                        </span>

                      </div>

                    )
                  )}

                </div>


                {/* HISTORY ID */}

                <p className="text-slate-400 text-xs mt-5">

                  Saved Record ID: #{result.history_id}

                </p>


                <p className="text-slate-500 text-xs mt-3 leading-relaxed">

                  Species identification represents the majority species
                  of the predicted cluster in the reference dataset.
                  It is not an individual prediction probability.

                </p>

              </div>

            ) : (

              <div className="mt-8 text-center py-12 border border-dashed border-slate-700 rounded-xl">

                <p className="text-4xl">

                  🌸

                </p>

                <p className="text-slate-400 mt-4">

                  No prediction yet

                </p>

                <p className="text-slate-500 text-sm mt-2">

                  Enter measurements to get started.

                </p>

              </div>

            )}

          </div>

        </section>


        {/* PREDICTION HISTORY */}

        <section className="bg-slate-900 border border-slate-800 rounded-xl p-6 md:p-8 mt-8">

          <div className="flex items-center justify-between flex-wrap gap-3">

            <div>

              <h2 className="text-xl font-semibold">

                Prediction History

              </h2>

              <p className="text-slate-400 text-sm mt-2">

                Previous predictions retrieved from MySQL.

              </p>

            </div>

            <span className="text-sm text-blue-400">

              {history.length} Records

            </span>

          </div>


          <div className="overflow-x-auto mt-6">

            <table className="w-full text-sm text-left">

              <thead className="text-slate-400 border-b border-slate-700">

                <tr>

                  <th className="py-4 px-3">ID</th>

                  <th className="py-4 px-3">Sepal Length</th>

                  <th className="py-4 px-3">Sepal Width</th>

                  <th className="py-4 px-3">Petal Length</th>

                  <th className="py-4 px-3">Petal Width</th>

                  <th className="py-4 px-3">Cluster</th>

                  <th className="py-4 px-3">Likely Species</th>

                </tr>

              </thead>


              <tbody>

                {history.map(item => (

                  <tr
                    key={item.id}
                    className="border-b border-slate-800 hover:bg-slate-800/50"
                  >

                    <td className="py-4 px-3">

                      {item.id}

                    </td>

                    <td className="py-4 px-3">

                      {item.sepal_length}

                    </td>

                    <td className="py-4 px-3">

                      {item.sepal_width}

                    </td>

                    <td className="py-4 px-3">

                      {item.petal_length}

                    </td>

                    <td className="py-4 px-3">

                      {item.petal_width}

                    </td>

                    <td className="py-4 px-3">

                      <span className="bg-blue-950 text-blue-300 px-3 py-1 rounded-full">

                        Cluster {item.predicted_cluster}

                      </span>

                    </td>

                    <td className="py-4 px-3 text-emerald-300">

                      {item.likely_species}

                    </td>

                  </tr>

                ))}


                {history.length === 0 && (

                  <tr>

                    <td
                      colSpan="7"
                      className="text-center text-slate-500 py-8"
                    >

                      No prediction history available.

                    </td>

                  </tr>

                )}

              </tbody>

            </table>

          </div>

        </section>


        {/* FOOTER */}

        <footer className="text-center text-slate-500 text-sm mt-10 pb-5">

          Iris Flower Clustering System

          <br />

          Powered by React, FastAPI, MySQL and Scikit-learn.

        </footer>

      </div>

    </main>

  );

}

export default App;
