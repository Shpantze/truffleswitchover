import { ApolloClient, InMemoryCache, ApolloLink, HttpLink } from '@apollo/client';
import { SetContextLink } from '@apollo/client/link/context';
import * as SecureStore from 'expo-secure-store'; // or your token storage library

// Create the auth link using SetContextLink for async token retrieval
const authLink = new SetContextLink(async (prevContext, operation) => {
  console.log('authLink started');
  const token = await SecureStore.getItemAsync('auth_token');
  console.log('token:', token);
  return {
    headers: {
      ...prevContext.headers,
      authorization: token ? `Bearer ${token}` : "",
    },
  };
});

// Create the HTTP link with your GraphQL server URI
const httpLink = new HttpLink({
  uri: 'http://localhost:8000/graphql/',
});

// Concatenate the links: auth runs first, then http sends the request
const link = ApolloLink.from([authLink, httpLink]);

// Create the Apollo client instance
const client = new ApolloClient({
  link,
  cache: new InMemoryCache(),
});

export default client;