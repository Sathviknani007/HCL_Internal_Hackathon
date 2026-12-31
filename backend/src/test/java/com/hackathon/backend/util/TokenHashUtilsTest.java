package com.hackathon.backend.util;

import org.junit.jupiter.api.Test;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertNotEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;

class TokenHashUtilsTest {

    @Test
    void sha256HexShouldProduceDeterministic64CharHexHash() {
        String first = TokenHashUtils.sha256Hex("sample-refresh-token");
        String second = TokenHashUtils.sha256Hex("sample-refresh-token");
        String other = TokenHashUtils.sha256Hex("different-refresh-token");

        assertEquals(64, first.length());
        assertEquals(first, second);
        assertNotEquals(first, other);
    }

    @Test
    void sha256HexShouldRejectBlankInput() {
        assertThrows(IllegalArgumentException.class, () -> TokenHashUtils.sha256Hex(" "));
        assertThrows(IllegalArgumentException.class, () -> TokenHashUtils.sha256Hex(null));
    }
}
