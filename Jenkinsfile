pipeline {
    agent any

    stages {
        stage('Tests Auth Service') {
            steps {
                dir('services/auth-service') {
                    sh 'npm ci'
                    sh 'npm test'
                }
            }
        }

        stage('Tests Task Service') {
            steps {
                dir('services/task-service') {
                    sh 'npm ci'
                    sh 'npm test'
                }
            }
        }

        stage('Tests Notification Service') {
            steps {
                dir('services/notification-service') {
                    sh 'npm ci'
                    sh 'npm test'
                }
            }
        }
    }
}
