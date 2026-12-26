pipeline {
    agent any

    options {
        disableConcurrentBuilds()
    }
   triggers {
    pollSCM('H/2 * * * *')
}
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

        stage('Build Docker Images') {
            steps {
                sh '''
                    docker build -t taskmanager-auth:ci-${BUILD_NUMBER} services/auth-service
                    docker build -t taskmanager-task:ci-${BUILD_NUMBER} services/task-service
                    docker build -t taskmanager-notification:ci-${BUILD_NUMBER} services/notification-service
                    docker build -t taskmanager-frontend:ci-${BUILD_NUMBER} frontend
                '''
            }
        }

        stage('Trivy Security Scan') {
            steps {
                sh '''
                    set -eu
                    failed=0

                    for service in auth task notification frontend
                    do
                        image="taskmanager-${service}:ci-${BUILD_NUMBER}"

                        echo "Scanning $image"

                        if trivy image --image-src docker --scanners vuln --severity CRITICAL --table-mode detailed --exit-code 1 "$image"
                        then
                            echo "PASS: $image"
                        else
                            echo "FAIL: $image"
                            failed=1
                        fi
                    done

                    exit "$failed"
                '''
            }
        }
     stage('Check Image Secrets') {
    steps {
        sh '''
            set -eu

            for service in auth task notification frontend
            do
                image="taskmanager-${service}:ci-${BUILD_NUMBER}"
                trivy image --image-src docker --scanners secret --table-mode detailed --exit-code 1 "$image"
            done
        '''
    }
}

stage('Push Docker Images') {
    steps {
        withCredentials([usernamePassword(
            credentialsId: 'dockerhub-credentials',
            usernameVariable: 'DOCKER_USER',
            passwordVariable: 'DOCKER_TOKEN'
        )]) {
            sh '''
                set +x
                set -eu

                export DOCKER_CONFIG="$(mktemp -d)"
                trap 'docker logout >/dev/null 2>&1 || true; rm -rf "$DOCKER_CONFIG"' 0

                printf '%s' "$DOCKER_TOKEN" | docker login -u "$DOCKER_USER" --password-stdin

                for service in auth task notification frontend
                do
                    local_image="taskmanager-${service}:ci-${BUILD_NUMBER}"
                    remote_image="${DOCKER_USER}/taskmanager-${service}:ci-${BUILD_NUMBER}"

                    docker tag "$local_image" "$remote_image"
                    docker push "$remote_image"
                done
            '''
        }
    }
}


        stage('Update GitOps Manifests') {
            when {
                expression {
                    env.GIT_BRANCH in ['origin/main', 'main', 'refs/remotes/origin/main']
                }
            }
            steps {
                withCredentials([usernamePassword(
                    credentialsId: 'github-gitops-credentials',
                    usernameVariable: 'GITHUB_USER',
                    passwordVariable: 'GITHUB_TOKEN'
                )]) {
                    sh 'bash ci/update-gitops.sh'
                }
            }
        }


    }
}
