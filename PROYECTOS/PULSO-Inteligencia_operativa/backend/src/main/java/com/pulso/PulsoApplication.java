package com.pulso;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.boot.context.properties.ConfigurationPropertiesScan;

@SpringBootApplication
@ConfigurationPropertiesScan
public class PulsoApplication {

    public static void main(String[] args) {
        SpringApplication.run(PulsoApplication.class, args);
    }
}
