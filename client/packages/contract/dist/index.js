import { Buffer } from "buffer";
import { Client as ContractClient, Spec as ContractSpec, } from "@stellar/stellar-sdk/contract";
export * from "@stellar/stellar-sdk";
export * as contract from "@stellar/stellar-sdk/contract";
export * as rpc from "@stellar/stellar-sdk/rpc";
if (typeof window !== "undefined") {
    //@ts-ignore Buffer exists
    window.Buffer = window.Buffer || Buffer;
}
export const networks = {
    testnet: {
        networkPassphrase: "Test SDF Network ; September 2015",
        contractId: "CABSN2FZCKZEBMVL6BUHZSUFVF3YALZFIGJZXOI2X5X76Q2KE3G443VO",
    }
};
export class Client extends ContractClient {
    options;
    static async deploy(
    /** Options for initializing a Client as well as for calling a method, with extras specific to deploying. */
    options) {
        return ContractClient.deploy(null, options);
    }
    constructor(options) {
        super(new ContractSpec(["AAAAAAAAAAAAAAAEaW5pdAAAAAEAAAAAAAAACXByb3Bvc2FscwAAAAAAA+oAAAARAAAAAA==",
            "AAAAAAAAAAAAAAAEdm90ZQAAAAIAAAAAAAAABXZvdGVyAAAAAAAAEwAAAAAAAAAIcHJvcG9zYWwAAAARAAAAAA==",
            "AAAAAAAAAAAAAAAJZ2V0X3ZvdGVzAAAAAAAAAQAAAAAAAAAIcHJvcG9zYWwAAAARAAAAAQAAAAQ=",
            "AAAAAAAAAAAAAAANZ2V0X3Byb3Bvc2FscwAAAAAAAAAAAAABAAAD6gAAABE="]), options);
        this.options = options;
    }
    fromJSON = {
        init: (this.txFromJSON),
        vote: (this.txFromJSON),
        get_votes: (this.txFromJSON),
        get_proposals: (this.txFromJSON)
    };
}
