# 🗳️ Soroban Voting DApp

## 📌 Project Description

Soroban Voting DApp is a decentralized voting system built on the Stellar blockchain using Soroban smart contracts. It enables trustless and transparent voting where results are immutable, verifiable, and free from centralized control.

This project demonstrates how blockchain can be leveraged to create fair digital governance systems, polls, and community-driven decision-making platforms.

---

## ⚙️ What it does

The smart contract allows users to:

* Initialize a set of proposals
* Cast a vote securely using their wallet
* Prevent duplicate voting per address
* Retrieve real-time vote counts for each proposal
* View all available proposals on-chain

All logic is executed on-chain via Soroban, ensuring integrity and transparency of the voting process.

---

## 🔗 Deployed Smart Contract

**Contract Address (CA):**
`CABSN2FZCKZEBMVL6BUHZSUFVF3YALZFIGJZXOI2X5X76Q2KE3G443VO`

> Deployed on Stellar Soroban Network

---

## ✨ Features

* 🔐 **Wallet-based Authentication**
  Only authorized users (wallet holders) can vote.

* 🚫 **One Person, One Vote**
  Prevents double voting using on-chain state tracking.

* 📊 **Transparent Results**
  Vote counts are publicly accessible and verifiable.

* ⚡ **Fast & Low Fees**
  Powered by Stellar’s high-performance Soroban runtime.

* 🧩 **Flexible Proposal System**
  Easily initialize multiple proposals.

* 🌐 **Fully Decentralized**
  No central authority controls or manipulates results.

---

## 🛠️ Tech Stack

* **Soroban SDK (Rust)**
* **Stellar Blockchain**
* **Smart Contract Storage (On-chain)**

---

## 🧪 How to Use

1. Deploy the contract (already deployed above)
2. Call `init()` with a list of proposals
3. Users call `vote()` with:

   * Their wallet address
   * Selected proposal
4. Fetch results using:

   * `get_votes(proposal)`
   * `get_proposals()`

---

## 🚀 Future Improvements

* ⏳ Time-bound voting (start/end deadlines)
* 🧠 DAO governance integration
* 🪙 Token-weighted voting
* 🧾 Vote history tracking
* 🖥️ Frontend dashboard (Next.js + Wallet Connect)
* 🔐 Anonymous voting (ZK proofs)

---

## 📜 License

MIT License

---

## 🤝 Contribution

Feel free to fork, improve, and build on top of this project. Contributions are welcome!
