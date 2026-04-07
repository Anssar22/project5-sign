import { ethers } from "https://cdn.jsdelivr.net/npm/ethers@6.7.0/+esm";

const CONTRACT = "0x0E3c65308C39aA2aAF623D78Bcf2482537E3Eb2F";

const ABI = [
  "function createDocument(string _hash, address[] _signers)",
  "function signDocument(uint256 id)",
  "function isAllowed(uint256 id, address user) view returns (bool)",
  "function isSigned(uint256 id, address user) view returns (bool)",
  "function isCompleted(uint256 id) view returns (bool)"
];

let provider, signer, contract;

const statusDisplay = document.getElementById("status");

function setStatus(text) {
  statusDisplay.innerText = text;
}

async function connect() {
  try {
    if (!window.ethereum) {
      setStatus("MetaMask not found");
      return;
    }

    provider = new ethers.BrowserProvider(window.ethereum);
    await provider.send("eth_requestAccounts", []);
    signer = await provider.getSigner();
    contract = new ethers.Contract(CONTRACT, ABI, signer);

    setStatus("Connected");
  } catch (error) {
    setStatus("Connect error");
  }
}

async function getHash(file) {
  const buffer = await file.arrayBuffer();
  const hashBuffer = await crypto.subtle.digest("SHA-256", buffer);
  const hashArray = Array.from(new Uint8Array(hashBuffer));
  return hashArray.map(b => b.toString(16).padStart(2, "0")).join("");
}

async function createDoc() {
  try {
    if (!contract) {
      setStatus("Connect MetaMask first");
      return;
    }

    const fileInput = document.getElementById("fileInput");
    const signersInput = document.getElementById("signers");

    if (!fileInput.files.length) {
      setStatus("Choose file");
      return;
    }

    const signers = signersInput.value
      .split(",")
      .map(s => s.trim())
      .filter(Boolean);

    if (!signers.length) {
      setStatus("Enter signers");
      return;
    }

    const file = fileInput.files[0];
    const hash = await getHash(file);

    const tx = await contract.createDocument(hash, signers);
    await tx.wait();

    setStatus("Created");
  } catch (error) {
    setStatus("Create error");
  }
}

async function signDoc() {
  try {
    if (!contract) {
      setStatus("Connect MetaMask first");
      return;
    }

    const id = document.getElementById("docId").value.trim();

    if (!id) {
      setStatus("Enter document ID");
      return;
    }

    const addr = await signer.getAddress();
    const allowed = await contract.isAllowed(id, addr);

    if (!allowed) {
      setStatus("Not allowed");
      return;
    }

    const tx = await contract.signDocument(id);
    await tx.wait();

    setStatus("Signed");
  } catch (error) {
    setStatus("Sign error");
  }
}

document.getElementById("connect").onclick = connect;
document.getElementById("create").onclick = createDoc;
document.getElementById("sign").onclick = signDoc;