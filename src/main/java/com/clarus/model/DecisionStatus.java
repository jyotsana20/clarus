package com.clarus.model;

public enum DecisionStatus {
    PENDING,    // still thinking it through
    DECIDED,    // a choice has been made
    REVIEWED,   // outcome has been reviewed
    REVERSED    // decision was later changed/undone
}
