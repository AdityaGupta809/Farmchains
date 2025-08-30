


import { useState,useEffect } from "react";
import { ShoppingCart, Leaf, X } from "lucide-react";

export default function Marketplace() {
  const [crops,setCrops] = useState([]);

  useEffect(() => {
    const fetchCrops = async () => {
      const data = await fetch('http://localhost:8000/api/crops');
      const json = await data.json();
      setCrops(json.data);
      console.log(json);
  
    };
    fetchCrops();
  },[])

  const [selectedCrop, setSelectedCrop] = useState(null);
  const [quantity, setQuantity] = useState("");

  const handleBuy = (crop) => {
    setSelectedCrop(crop);
    setQuantity("");
  };

  const handleConfirmPurchase = () => {
    alert(
      `You bought ${quantity} kg of ${selectedCrop.name} from ${selectedCrop.farmer} for ${totalPrice} MON`
    );
    setSelectedCrop(null);
  };

  // calculate price
  const unitPrice = selectedCrop
    ? parseInt(selectedCrop.price.split(" ")[0])
    : 0;
  const totalPrice = quantity ? unitPrice * quantity : 0;

  return (
    <div className="min-h-screen bg-[#0a1a2f] text-white px-6 py-10">
      <h1 className="text-3xl font-bold mb-8">🌾 Marketplace</h1>

      <div className="overflow-x-auto">
        <table className="min-w-full border border-gray-700 rounded-lg shadow-lg">
          <thead className="bg-[#12263f]">
            <tr>
             
              <th className="px-6 py-3 text-left text-sm font-semibold">Crop</th>
              <th className="px-6 py-3 text-left text-sm font-semibold">Farmer</th>
              <th className="px-6 py-3 text-left text-sm font-semibold">Available</th>
              <th className="px-6 py-3 text-left text-sm font-semibold">Price (per kg)</th>
              <th className="px-6 py-3 text-left text-sm font-semibold">Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-700">
            {crops.map((crop) => (
              <tr key={crop._id} className="hover:bg-[#1b2d4a] transition">
             
                <td className="px-6 py-4 flex items-center gap-2">
                  <Leaf className="h-5 w-5 text-green-400" />
                  {crop.name}
                </td>
                <td className="px-6 py-4">{crop.farmer.name}</td>
                <td className="px-6 py-4">{crop.quantity} kg</td>
                <td className="px-6 py-4 text-green-400 font-semibold">
                  {crop.pricePerUnit} MON
                </td>
                <td className="px-6 py-4">
                  <button
                    onClick={() => handleBuy(crop)}
                    className="flex items-center gap-2 px-4 py-2 rounded-xl bg-green-500 hover:bg-green-600 text-white transition"
                  >
                    <ShoppingCart size={18} />
                    Buy
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Modal */}
      {selectedCrop && (
        <div className="fixed inset-0 bg-black bg-opacity-60 flex items-center justify-center z-50">
          <div className="bg-[#12263f] p-6 rounded-2xl shadow-xl w-96 relative">
            {/* Close Button */}
            <button
              onClick={() => setSelectedCrop(null)}
              className="absolute top-3 right-3 text-gray-400 hover:text-white"
            >
              <X size={20} />
            </button>

            <h2 className="text-xl font-bold mb-4">
              Buy {selectedCrop.name} from {selectedCrop.farmer}
            </h2>
            <p className="text-sm text-gray-400 mb-2">
              Price per kg:{" "}
              <span className="text-green-400">{selectedCrop.price}</span>
            </p>
            <p className="text-sm text-gray-400 mb-4">
              Available: {selectedCrop.quantity} kg
            </p>

            {/* Quantity Input */}
            <input
              type="number"
              value={quantity}
              min={1}
              max={selectedCrop.quantity}
              onChange={(e) => setQuantity(e.target.value)}
              placeholder="Enter quantity (kg)"
              className="w-full px-4 py-2 rounded-lg bg-[#0a1a2f] border border-gray-600 text-white focus:outline-none focus:ring-2 focus:ring-green-500 mb-4"
            />

            {/* Show total price */}
            {quantity && (
              <p className="text-sm text-gray-300 mb-4">
                Total Price:{" "}
                <span className="text-green-400 font-semibold">
                  {totalPrice} MON
                </span>
              </p>
            )}

            {/* Confirm Button */}
            <button
              onClick={handleConfirmPurchase}
              disabled={!quantity || quantity <= 0 || quantity > selectedCrop.quantity}
              className="w-full py-2 rounded-lg bg-green-500 hover:bg-green-600 disabled:opacity-50 disabled:cursor-not-allowed transition"
            >
              Confirm Purchase
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
