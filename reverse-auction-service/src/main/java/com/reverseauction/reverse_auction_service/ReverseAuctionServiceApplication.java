package com.reverseauction.reverse_auction_service;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.scheduling.annotation.EnableAsync;

@SpringBootApplication
@EnableAsync
public class ReverseAuctionServiceApplication {

	public static void main(String[] args) {
		SpringApplication.run(ReverseAuctionServiceApplication.class, args);
	}

}
