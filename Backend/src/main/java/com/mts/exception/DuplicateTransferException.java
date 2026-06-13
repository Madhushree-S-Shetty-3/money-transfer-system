package com.mts.exception;

public class DuplicateTransferException extends RuntimeException {

    public DuplicateTransferException() {
        super("Duplicate transfer request");
    }

    public DuplicateTransferException(String message) {
        super(message);
    }
}
