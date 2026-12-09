//---------Part2------------
const fs = require('fs');
const { resolve } = require('path');
const express = require('express');

const app = express();
const port = 3000;

app.use(express.json());


async function readUsers() {
    const filePath = resolve(__dirname, "users.json");
    const data = await fs.promises.readFile(filePath, 'utf-8');
    return JSON.parse(data);
}

//(1) Adding a new user
app.post('/user', async (req, res) => {
    try {
        const users = await readUsers();
        const { email } = req.body;
        const newUser = {
            id: users.length + 1,
            ...req.body
        };

        const isExist = users.some(user => user.email === email);
        if (isExist) {
            return res.status(400).json({
                message: "Email already exists"
            });
        }

        users.push(newUser);
        await fs.promises.writeFile(
            resolve(__dirname, "users.json"),
            JSON.stringify(users)
        );

        return res.status(201).json({
            message: "User added successfully"
        });

    } catch (err) {
        console.error(err);
    }
});

//(2) Updating an existing user
app.patch('/user/:id', async (req, res) => {
    try {
        const users = await readUsers();
        const { id } = req.params;
        const user = users.find(user => user.id == id);
        if (!user) {
            return res.status(404).json({
                message: "User ID not found"
            })
        }
        else {
            const upadatedUser = {
                ...user,
                ...req.body
            }
            await fs.promises.writeFile(
                resolve(__dirname, "users.json"),
                JSON.stringify(users.map(user => user.id == id ? upadatedUser : user))
            );
            return res.status(200).json({
                message: "User updated successfully",
            });
        }


    } catch (err) {
        console.error(err);
    }
});

// (3) Deleting a user
app.delete('/user{/:id}', async (req, res) => {
    const { id } = req.params;
    try {
        const users = await readUsers();
        const user = users.find(user => user.id == id);
        if (!user) {

            return res.status(404).json({
                message: "User ID not found"
            });
        }
        else {
            await fs.promises.writeFile(
                resolve(__dirname, "users.json"),
                JSON.stringify(users.filter(user => user.id != id))
            );
            return res.status(200).json({
                message: "User deleted successfully",
            });
        }

    } catch (error) {
        console.error(error);
    }
});

//(4) Get a user by names
app.get('/user/getByName', async (req, res) => {
    const { name } = req.query;
    try {
        const users = await readUsers();
        const matchedUsers = users.filter(user => user.name == name);
        if (!matchedUsers.length) {
            return res.status(404).json({
                message: "User name not found"
            })
        }
        return res.status(200).json(matchedUsers);
    } catch (error) {
        console.error(error);

    }
})
//(5) Get all users
app.get('/user', async (req, res) => {
    try {
        const users = await readUsers();
        return res.status(200).json(
            users
        );
    } catch (error) {
        console.log(error);
    }
})


//(6) filter users by minimum age
app.get('/user/filter', async (req, res) => {
    try {
        const { minAge } = req.query
        const users = await readUsers();
        const matchedUsers = users.filter(user => user.age >= minAge)
        if (!matchedUsers.length) {
            return res.status(404).json({
                message: "no users found"
            })
        }
        return res.status(200).json(matchedUsers);
    } catch (error) {
        console.error(error);
    }
});

//(7) get user by id
app.get('/user/:id', async (req, res) => {
    const { id } = req.params;
    try {
        const users = await readUsers();
        const user = users.find(user => user.id == id);
        if (!user) {
            return res.status(404).json({
                message: "User not found"
            })
        }
        return res.status(200).json(user);
    } catch (error) {
        console.error(error);
    }
});
app.listen(port, () => {
    console.log(`Server is running on port ${port}`);
});
