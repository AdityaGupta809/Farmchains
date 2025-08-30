import { useState } from "react";
import { ethers } from "ethers";

export const useWallet = () => {
  const [account, setAccount] = useState(null);
  const [provider, setProvider] = useState(null);
  const [signer, setSigner] = useState(null);

  const connectWallet = async () => {
    if (!window.ethereum) {
      alert("MetaMask not found. Please install it.");
      return;
    }

    try {
      const accounts = await window.ethereum.request({ method: "eth_requestAccounts" });
      setAccount(accounts[0]);

      const prov = new ethers.BrowserProvider(window.ethereum);
      setProvider(prov);

      const s = await prov.getSigner();
      setSigner(s);
    } catch (err) {
      console.error(err);
    }
  };

  return { account, provider, signer, connectWallet };
};
