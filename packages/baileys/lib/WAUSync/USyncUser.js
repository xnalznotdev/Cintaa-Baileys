/** Someone to ask about in a {@link USyncQuery}. Set only what you know about them. */
export class USyncUser {
    /**
     * Sets their JID.
     *
     * @param id - the JID
     * @returns the same user
     */
    withId(id) {
        this.id = id;
        return this;
    }
    /**
     * Sets their LID.
     *
     * @param lid - the LID
     * @returns the same user
     */
    withLid(lid) {
        this.lid = lid;
        return this;
    }
    /**
     * Sets their phone number.
     *
     * @param phone - the number, with a `+` in front
     * @returns the same user
     */
    withPhone(phone) {
        this.phone = phone;
        return this;
    }
    /**
     * Sets their username.
     *
     * @param username - the username, without `@`
     * @returns the same user
     */
    withUsername(username) {
        this.username = username;
        return this;
    }
    /**
     * Sets the PIN of their username.
     *
     * @param usernameKey - the PIN
     * @returns the same user
     */
    withUsernameKey(usernameKey) {
        this.usernameKey = usernameKey;
        return this;
    }
    /**
     * Sets how they are related to your contacts.
     *
     * @param type - the relation
     * @returns the same user
     */
    withType(type) {
        this.type = type;
        return this;
    }
    /**
     * Sets which persona of a bot to ask about.
     *
     * @param personaId - the persona's ID
     * @returns the same user
     */
    withPersonaId(personaId) {
        this.personaId = personaId;
        return this;
    }
}
