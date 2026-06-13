package com.mts.config;

import org.springframework.core.env.Environment;
import org.springframework.stereotype.Component;

import java.util.Arrays;

@Component
public class EnvDebugLogger {

    public EnvDebugLogger(Environment env) {
        System.out.println("spring.datasource.url = " + env.getProperty("spring.datasource.url"));
        System.out.println("Active profiles = " + Arrays.toString(env.getActiveProfiles()));
    }
}
