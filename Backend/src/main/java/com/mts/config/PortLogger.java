package com.mts.config;

import org.springframework.core.env.Environment;
import org.springframework.stereotype.Component;

@Component
public class PortLogger {

    public PortLogger(Environment env) {
        System.out.println("Running on port: " + env.getProperty("server.port"));
    }
}
