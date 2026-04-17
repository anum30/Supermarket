"use strict";

const express = require("express");
const bodyParser = require("body-parser");
const fs = require("fs");
const path = require("path");

const app = express();
const port = 5001;

// incorrect number of arguments
if(process.argv.length !== 3){
    console.log("Usage supermarketServer.js jsonFile");
    process.exit(1);
}

// getting the data and turning JSON into js object
const filename = process.argv[2];
const data = fs.readFileSync(filename, 'utf-8');
const itemData = JSON.parse(data);
const items = itemData.itemsList;

// for the endpoints
app.set("view engine", "ejs");
app.set("views", path.resolve(__dirname, "templates"));

app.use(bodyParser.urlencoded({extended:false}));

// creating a class for the customer to later print the order
class CustomerInfo{
    #name;

    constructor(name, email, delivery){
        this.#name = name;
        this.email = email;
        this.delivery = delivery 
    }

    getName() { 
        return this.#name;
    }

    setName(name) {this.#name = name}

    getInfo(){
        return `Customers Info\n Name: ${this.#name}\n Email: ${this.email}\n Delivery ${this.delivery}`
    }

}

// defining and processing endpoints

app.get("/", (request, response) => {
    response.render("index");
});

app.get("/catalog", (request, response) => { 
    let itemsTable = `
    <table border="1">
    <tr><th>Item</th><th>Cost</th></tr>
    `;

    items.forEach(item => {
        itemsTable += `
        <tr>
            <td>${item.name}</td>
            <td>$${Number(item.cost).toFixed(2)}</td>
        </tr>
        `;
    });

    itemsTable += `</table>`;

    response.render("displayItems", { itemsTable });
    
});

// dropdown menu in order
app.get("/order", (request, response) => { 

    let options = "";

    items.forEach(item => {
        options += `<option value="${item.name}">${item.name}</option>`;
    });

    // render the template with options
    response.render("placeOrder", { items: options });

});

// final page after order is submitted
app.post("/order", (request, response) => { 
    // getting the information for the order from the form
    const { name, email, delivery } = request.body;
    const orderedItems = request.body.itemsSelected;
    const customer = new CustomerInfo(name, email, delivery);

    let orderTable = "<table border='1'>";
    orderTable += "<tr><th>Item</th><th>Cost</th></tr>";

    let total = 0; 

    if (Array.isArray(orderedItems)){
     // going through each item and adding to the ordered Table
     orderedItems.forEach(itemName=> {
        const product = items.find(i => i.name === itemName);
        if (product){
            orderTable += `<tr>
                            <td>${product.name}</td>
                            <td>$${Number(product.cost).toFixed(2)}</td>
                            </tr>`;
            total += Number(product.cost);
        }
    })

    } else {
        const oneItem = items.find(j => j.name === orderedItems);
        if (oneItem) {
            orderTable += `<tr>
                            <td>${oneItem.name}</td>
                            <td>$${Number(oneItem.cost).toFixed(2)}</td>
                        </tr>`;
            total += Number(oneItem.cost);
        }
    }
    
    orderTable += `<tr>
                    <td><strong>Total</strong></td>
                    <td>$${total.toFixed(2)}</td>
                    </tr>`;
    orderTable += "</table>";

    response.render("orderConfirmation", {
        name: customer.getName(),
        email: customer.email,
        delivery: customer.delivery,
        orderTable: orderTable
    });

});


// command line interpreter
console.log(`Web server is running at http://localhost:${port}`);
process.stdout.write("Type itemsList or stop to shutdown the server: ");
process.stdin.setEncoding("utf8"); /* encoding */

process.stdin.on('readable', () => {  /* on equivalent to addEventListener */
	const dataInput = process.stdin.read();
	if (dataInput !== null) {
		const command = dataInput.trim();
		if (command === "stop") {
			// Not using console.log as it adds a newline by default
			process.stdout.write("Shutting down the server\n"); 
            process.exit(0);  /* exiting */

        } else if (command === "itemsList"){
            console.log(items);

		} else{
            /* After invalid command, we cannot type anything else */
			process.stdout.write(`Invalid command: ${command}\n`);
        }
		process.stdin.resume(); // Allows the code to process next request
        process.stdout.write("Type itemsList or stop to shutdown the server: ");
    }

    
});

// server
app.listen(port);
console.log(`Web server is running at http://localhost:${port}`);