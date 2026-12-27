import React from 'react';
import StripeCheckout from 'react-stripe-checkout';
import axios from 'axios';

const StripeCheckoutButton = ({ price, cartItems }) => {
    const priceForStripe = price * 100;
    const publishableKey = 'pk_test_CViqIHGnYOewhxJHT740X0iS00zaaFsQMt';

    const onToken = (token) => {
        axios({
            url: '/payment',
            method: 'post',
            data: {
                tokenId: token.id,
                expectedAmount: priceForStripe,
                items: cartItems.map(({ id, quantity }) => ({ id, quantity })),
            },
        })
            .then(() => {
                alert('Payment successful');
            })
            .catch(() => {
                alert('There was an issue with your payment. Please check your cart and try again.');
            });
    };

    return (
        <StripeCheckout
            label="Pay Now"
            name="CRWN Clothing"
            billingAddress
            shippingAddress
            image="https://svgshare.com/i/CUz.svg"
            description={`Your total is $${price}`}
            amount={priceForStripe}
            panelLabel="Pay Now"
            token={onToken}
            stripeKey={publishableKey}
        />
    );
};

export default StripeCheckoutButton;
