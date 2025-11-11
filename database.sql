-- Create Database
CREATE DATABASE student_canteen;
USE student_canteen;

-- Table 1: Students
CREATE TABLE students (
    student_id INT PRIMARY KEY AUTO_INCREMENT,
    student_name VARCHAR(100) NOT NULL,
    course VARCHAR(50),
    year INT
);

-- Table 2: Food Items
CREATE TABLE food_items (
    food_id INT PRIMARY KEY AUTO_INCREMENT,
    food_name VARCHAR(100) NOT NULL,
    category VARCHAR(50),
    price DECIMAL(6,2) NOT NULL
);

-- Table 3: Orders
CREATE TABLE orders (
    order_id INT PRIMARY KEY AUTO_INCREMENT,
    student_id INT,
    order_date DATE DEFAULT (CURRENT_DATE),
    FOREIGN KEY (student_id) REFERENCES students(student_id)
);

-- Table 4: Order Items
CREATE TABLE order_items (
    order_item_id INT PRIMARY KEY AUTO_INCREMENT,
    order_id INT,
    food_id INT,
    quantity INT DEFAULT 1,
    FOREIGN KEY (order_id) REFERENCES orders(order_id),
    FOREIGN KEY (food_id) REFERENCES food_items(food_id)
);

-- Students
INSERT INTO students (student_name, course, year) VALUES
('Sandesh', 'Computer Science', 2),
('Thanush', 'Information Tech', 3),
('Nikhil','Arts',4);


-- Food Items
INSERT INTO food_items (food_name, category, price) VALUES
('Cappuccino', 'Beverage', 50.00),
('Sandwich', 'Snack', 70.00),
('Vanilla Ice Cream', 'Dessert', 40.00),
('Maggie', 'Meal', 60.00),
('Burger', 'Meal', 90.00);

-- Orders
INSERT INTO orders (student_id, order_date) VALUES
(1, '2025-11-05'),
(2, '2025-11-05'),
(4, '2025-11-05');
(4,'2025-11-05');

-- Order Items
INSERT INTO order_items (order_id, food_id, quantity) VALUES
(1, 1, 2),  -- Prajwal ordered 2 Cappuccino
(1, 2, 1),  -- 1 Sandwich
(2, 3, 2),  -- Pruthvi ordered 2 Vanilla Ice Cream
(3, 4, 1),  -- order_id 3 now belongs to student_id 4 (Arnold): 1 Maggie
(3, 5, 1);  -- order_id 3 now belongs to student_id 4 (Arnold): 1 Burger
