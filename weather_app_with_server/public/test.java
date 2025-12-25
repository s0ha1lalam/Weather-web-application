aimport javax.swing.*;
import java.awt.*;
import java.awt.event.*;

public class StudentInputForm extends JFrame {

    private JTextField rollField;
    private JButton submitButton;
    private JLabel messageLabel;

    public StudentInputForm() {

        setTitle("Student Roll Number Input");
        setSize(350, 200);
        setDefaultCloseOperation(JFrame.EXIT_ON_CLOSE);
        setLayout(new FlowLayout());

        JLabel label = new JLabel("Enter Roll Number:");
        rollField = new JTextField(15);
        submitButton = new JButton("Submit");
        messageLabel = new JLabel("");

        add(label);
        add(rollField);
        add(submitButton);
        add(messageLabel);

        submitButton.addActionListener(new ActionListener() {
            public void actionPerformed(ActionEvent e) {
                String roll = rollField.getText().trim();
                if(roll.isEmpty()){
                    messageLabel.setText("Please enter roll number");
                } else {
                    messageLabel.setText("Roll Number Submitted: " + roll);
                }
            }
        });

        setVisible(true);
    }

    public static void main(String[] args) {
        new StudentInputForm();
    }
}


next







import java.util.Scanner;

public class WeatherPrimeCheck {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);

        // Read any number from user (temperature or just a number)
        System.out.print("Enter today's weather number (ex: temperature): ");
        int num = sc.nextInt();

        // Check prime or not
        boolean prime = true;

        if(num <= 1){
            prime = false;
        } else {
            for(int i = 2; i <= num/2; i++){
                if(num % i == 0){
                    prime = false;
                    break;
                }
            }
        }
