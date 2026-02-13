package com.reverseauction.reverse_auction_service;

import com.amazonaws.services.s3.AmazonS3;
import org.junit.jupiter.api.Test;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.test.mock.mockito.MockBean;

@SpringBootTest
class ReverseAuctionServiceApplicationTests {

	@MockBean
	private AmazonS3 amazonS3;

	@Test
	void contextLoads() {
	}

}
