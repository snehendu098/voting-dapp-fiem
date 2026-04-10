#![no_std]

use soroban_sdk::{contract, contractimpl, symbol_short, Symbol, Env, Vec, Address};

#[contract]
pub struct VotingContract;

#[contractimpl]
impl VotingContract {

    // Initialize proposal list
    pub fn init(env: Env, proposals: Vec<Symbol>) {
        env.storage().instance().set(&symbol_short!("proposals"), &proposals);

        for proposal in proposals.iter() {
            env.storage().instance().set(&proposal, &0u32);
        }
    }

    // Vote for a proposal
    pub fn vote(env: Env, voter: Address, proposal: Symbol) {
        voter.require_auth();

        let voted_key = (symbol_short!("voted"), voter.clone());

        // Prevent double voting
        if env.storage().instance().has(&voted_key) {
            panic!("Already voted");
        }

        let mut count: u32 = env
            .storage()
            .instance()
            .get(&proposal)
            .unwrap_or(0);

        count += 1;

        env.storage().instance().set(&proposal, &count);
        env.storage().instance().set(&voted_key, &true);
    }

    // Get vote count
    pub fn get_votes(env: Env, proposal: Symbol) -> u32 {
        env.storage().instance().get(&proposal).unwrap_or(0)
    }

    // Get all proposals
    pub fn get_proposals(env: Env) -> Vec<Symbol> {
        env.storage()
            .instance()
            .get(&symbol_short!("proposals"))
            .unwrap()
    }
}