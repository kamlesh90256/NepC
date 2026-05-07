# AWS Deployment Guide

## Prerequisites

- AWS Account with appropriate permissions
- AWS CLI configured (`aws configure`)
- Docker & Docker Compose installed
- Git installed

## Architecture Overview

```
┌─────────────────────────────────────────────────┐
│                  Route 53 (DNS)                 │
└────────────────┬────────────────────────────────┘
                 │
┌────────────────v──────────────────────────────┐
│         CloudFront (CDN) + WAF                │
└────────────────┬──────────────────────────────┘
                 │
      ┌──────────┴──────────┐
      │                     │
┌─────v──────┐      ┌──────v────────┐
│  Frontend  │      │ Load Balancer  │
│ (Vercel)   │      │   (ALB)        │
└────────────┘      └──────┬────────┘
                           │
                    ┌──────v─────────┐
                    │   EC2 Cluster  │
                    │  (Auto-scale)  │
                    └──────┬─────────┘
                           │
        ┌──────────────────┼──────────────────┐
        │                  │                  │
    ┌───v───┐          ┌───v───┐         ┌───v────┐
    │  RDS  │          │ Redis │         │ S3     │
    │(Multi-│          │ Cache │         │ Bucket │
    │ AZ)   │          │       │         │        │
    └───────┘          └───────┘         └────────┘
```

## Option 1: Automated Deployment (Terraform)

### 1. Install Terraform

```bash
# Download from https://www.terraform.io/downloads.html
# Or install via package manager:
# macOS: brew install terraform
# Ubuntu: sudo snap install terraform --classic
# Windows: choco install terraform
```

### 2. Set AWS Credentials

```bash
aws configure
# Enter: AWS Access Key ID, Secret Access Key, Region (us-east-1), Output Format (json)
```

### 3. Create `aws-deploy/main.tf`

```hcl
provider "aws" {
  region = var.aws_region
}

# VPC
resource "aws_vpc" "nepc" {
  cidr_block           = "10.0.0.0/16"
  enable_dns_hostnames = true
  enable_dns_support   = true

  tags = {
    Name = "nepc-vpc"
  }
}

# Public Subnets (for ALB and Bastion)
resource "aws_subnet" "public_1" {
  vpc_id                  = aws_vpc.nepc.id
  cidr_block              = "10.0.1.0/24"
  availability_zone       = "${var.aws_region}a"
  map_public_ip_on_launch = true

  tags = {
    Name = "nepc-public-1"
  }
}

resource "aws_subnet" "public_2" {
  vpc_id                  = aws_vpc.nepc.id
  cidr_block              = "10.0.2.0/24"
  availability_zone       = "${var.aws_region}b"
  map_public_ip_on_launch = true

  tags = {
    Name = "nepc-public-2"
  }
}

# Private Subnets (for EC2 and RDS)
resource "aws_subnet" "private_1" {
  vpc_id            = aws_vpc.nepc.id
  cidr_block        = "10.0.10.0/24"
  availability_zone = "${var.aws_region}a"

  tags = {
    Name = "nepc-private-1"
  }
}

resource "aws_subnet" "private_2" {
  vpc_id            = aws_vpc.nepc.id
  cidr_block        = "10.0.11.0/24"
  availability_zone = "${var.aws_region}b"

  tags = {
    Name = "nepc-private-2"
  }
}

# Internet Gateway
resource "aws_internet_gateway" "nepc" {
  vpc_id = aws_vpc.nepc.id

  tags = {
    Name = "nepc-igw"
  }
}

# Route Table for Public Subnets
resource "aws_route_table" "public" {
  vpc_id = aws_vpc.nepc.id

  route {
    cidr_block      = "0.0.0.0/0"
    gateway_id      = aws_internet_gateway.nepc.id
  }

  tags = {
    Name = "nepc-public-rt"
  }
}

resource "aws_route_table_association" "public_1" {
  subnet_id      = aws_subnet.public_1.id
  route_table_id = aws_route_table.public.id
}

resource "aws_route_table_association" "public_2" {
  subnet_id      = aws_subnet.public_2.id
  route_table_id = aws_route_table.public.id
}

# RDS Security Group
resource "aws_security_group" "rds" {
  vpc_id = aws_vpc.nepc.id

  ingress {
    from_port       = 5432
    to_port         = 5432
    protocol        = "tcp"
    security_groups = [aws_security_group.ecs.id]
  }

  egress {
    from_port   = 0
    to_port     = 0
    protocol    = "-1"
    cidr_blocks = ["0.0.0.0/0"]
  }

  tags = {
    Name = "nepc-rds-sg"
  }
}

# RDS Instance
resource "aws_db_instance" "nepc" {
  identifier       = "nepc-db"
  engine           = "postgres"
  engine_version   = "15.0"
  instance_class   = var.db_instance_class
  allocated_storage = 20
  storage_type     = "gp3"

  db_name  = "nepc"
  username = var.db_username
  password = var.db_password

  vpc_security_group_ids = [aws_security_group.rds.id]
  db_subnet_group_name   = aws_db_subnet_group.nepc.name
  
  multi_az               = true
  publicly_accessible    = false
  skip_final_snapshot    = false
  final_snapshot_identifier = "nepc-db-final-${formatdate("YYYY-MM-DD-hhmm", timestamp())}"

  tags = {
    Name = "nepc-db"
  }
}

# DB Subnet Group
resource "aws_db_subnet_group" "nepc" {
  name       = "nepc-db-subnet"
  subnet_ids = [aws_subnet.private_1.id, aws_subnet.private_2.id]

  tags = {
    Name = "nepc-db-subnet"
  }
}

# ElastiCache (Redis)
resource "aws_elasticache_cluster" "nepc" {
  cluster_id           = "nepc-redis"
  engine               = "redis"
  node_type            = var.redis_node_type
  num_cache_nodes      = 1
  parameter_group_name = "default.redis7"
  port                 = 6379
  engine_version       = "7.0"

  security_group_ids = [aws_security_group.redis.id]
  subnet_group_name  = aws_elasticache_subnet_group.nepc.name

  tags = {
    Name = "nepc-redis"
  }
}

# Redis Security Group
resource "aws_security_group" "redis" {
  vpc_id = aws_vpc.nepc.id

  ingress {
    from_port       = 6379
    to_port         = 6379
    protocol        = "tcp"
    security_groups = [aws_security_group.ecs.id]
  }

  egress {
    from_port   = 0
    to_port     = 0
    protocol    = "-1"
    cidr_blocks = ["0.0.0.0/0"]
  }

  tags = {
    Name = "nepc-redis-sg"
  }
}

# ElastiCache Subnet Group
resource "aws_elasticache_subnet_group" "nepc" {
  name       = "nepc-cache-subnet"
  subnet_ids = [aws_subnet.private_1.id, aws_subnet.private_2.id]
}

# ALB Security Group
resource "aws_security_group" "alb" {
  vpc_id = aws_vpc.nepc.id

  ingress {
    from_port   = 80
    to_port     = 80
    protocol    = "tcp"
    cidr_blocks = ["0.0.0.0/0"]
  }

  ingress {
    from_port   = 443
    to_port     = 443
    protocol    = "tcp"
    cidr_blocks = ["0.0.0.0/0"]
  }

  egress {
    from_port   = 0
    to_port     = 0
    protocol    = "-1"
    cidr_blocks = ["0.0.0.0/0"]
  }

  tags = {
    Name = "nepc-alb-sg"
  }
}

# ECS Security Group
resource "aws_security_group" "ecs" {
  vpc_id = aws_vpc.nepc.id

  ingress {
    from_port       = 4000
    to_port         = 4000
    protocol        = "tcp"
    security_groups = [aws_security_group.alb.id]
  }

  egress {
    from_port   = 0
    to_port     = 0
    protocol    = "-1"
    cidr_blocks = ["0.0.0.0/0"]
  }

  tags = {
    Name = "nepc-ecs-sg"
  }
}

# Application Load Balancer
resource "aws_lb" "nepc" {
  name               = "nepc-alb"
  internal           = false
  load_balancer_type = "application"
  security_groups    = [aws_security_group.alb.id]
  subnets            = [aws_subnet.public_1.id, aws_subnet.public_2.id]

  tags = {
    Name = "nepc-alb"
  }
}

# ALB Target Group
resource "aws_lb_target_group" "nepc" {
  name        = "nepc-tg"
  port        = 4000
  protocol    = "HTTP"
  vpc_id      = aws_vpc.nepc.id
  target_type = "ip"

  health_check {
    healthy_threshold   = 2
    unhealthy_threshold = 2
    timeout             = 3
    interval            = 30
    path                = "/api/health"
    matcher             = "200"
  }

  tags = {
    Name = "nepc-tg"
  }
}

# ALB Listener
resource "aws_lb_listener" "nepc" {
  load_balancer_arn = aws_lb.nepc.arn
  port              = 80
  protocol          = "HTTP"

  default_action {
    type             = "forward"
    target_group_arn = aws_lb_target_group.nepc.arn
  }
}

# ECS Cluster
resource "aws_ecs_cluster" "nepc" {
  name = "nepc-cluster"

  setting {
    name  = "containerInsights"
    value = "enabled"
  }

  tags = {
    Name = "nepc-cluster"
  }
}

# ECS Task Definition
resource "aws_ecs_task_definition" "nepc" {
  family                   = "nepc-backend"
  network_mode             = "awsvpc"
  requires_compatibilities = ["FARGATE"]
  cpu                      = var.ecs_task_cpu
  memory                   = var.ecs_task_memory

  container_definitions = jsonencode([
    {
      name      = "nepc-backend"
      image     = var.docker_image_backend
      essential = true

      portMappings = [
        {
          containerPort = 4000
          protocol      = "tcp"
        }
      ]

      environment = [
        {
          name  = "NODE_ENV"
          value = "production"
        },
        {
          name  = "PORT"
          value = "4000"
        },
        {
          name  = "DATABASE_URL"
          value = "postgresql://${var.db_username}:${var.db_password}@${aws_db_instance.nepc.endpoint}/nepc"
        },
        {
          name  = "REDIS_URL"
          value = "redis://${aws_elasticache_cluster.nepc.cache_nodes[0].address}:6379"
        },
        {
          name  = "JWT_SECRET"
          value = var.jwt_secret
        }
      ]

      logConfiguration = {
        logDriver = "awslogs"

        options = {
          "awslogs-group"         = aws_cloudwatch_log_group.nepc.name
          "awslogs-region"        = var.aws_region
          "awslogs-stream-prefix" = "ecs"
        }
      }
    }
  ])

  tags = {
    Name = "nepc-task"
  }
}

# CloudWatch Log Group
resource "aws_cloudwatch_log_group" "nepc" {
  name              = "/ecs/nepc-backend"
  retention_in_days = 7

  tags = {
    Name = "nepc-logs"
  }
}

# ECS Service
resource "aws_ecs_service" "nepc" {
  name            = "nepc-service"
  cluster         = aws_ecs_cluster.nepc.id
  task_definition = aws_ecs_task_definition.nepc.arn
  desired_count   = var.ecs_desired_count
  launch_type     = "FARGATE"

  network_configuration {
    subnets          = [aws_subnet.private_1.id, aws_subnet.private_2.id]
    security_groups  = [aws_security_group.ecs.id]
    assign_public_ip = false
  }

  load_balancer {
    target_group_arn = aws_lb_target_group.nepc.arn
    container_name   = "nepc-backend"
    container_port   = 4000
  }

  depends_on = [
    aws_lb_listener.nepc,
    aws_db_instance.nepc,
    aws_elasticache_cluster.nepc
  ]

  tags = {
    Name = "nepc-service"
  }
}

# Auto Scaling Target
resource "aws_appautoscaling_target" "ecs_target" {
  max_capacity       = var.ecs_max_capacity
  min_capacity       = var.ecs_desired_count
  resource_id        = "service/${aws_ecs_cluster.nepc.name}/${aws_ecs_service.nepc.name}"
  scalable_dimension = "ecs:service:DesiredCount"
  service_namespace  = "ecs"
}

# Auto Scaling Policy
resource "aws_appautoscaling_policy" "ecs_policy" {
  name               = "nepc-autoscaling"
  policy_type        = "TargetTrackingScaling"
  resource_id        = aws_appautoscaling_target.ecs_target.resource_id
  scalable_dimension = aws_appautoscaling_target.ecs_target.scalable_dimension
  service_namespace  = aws_appautoscaling_target.ecs_target.service_namespace

  target_tracking_scaling_policy_configuration {
    predefined_metric_specification {
      predefined_metric_type = "ECSServiceAverageCPUUtilization"
    }
    target_value = 70.0
  }
}

# Outputs
output "alb_dns_name" {
  description = "DNS name of the ALB"
  value       = aws_lb.nepc.dns_name
}

output "rds_endpoint" {
  description = "RDS endpoint"
  value       = aws_db_instance.nepc.endpoint
  sensitive   = true
}

output "redis_endpoint" {
  description = "Redis endpoint"
  value       = "${aws_elasticache_cluster.nepc.cache_nodes[0].address}:${aws_elasticache_cluster.nepc.port}"
}
```

### 4. Create `aws-deploy/variables.tf`

```hcl
variable "aws_region" {
  default = "us-east-1"
}

variable "db_username" {
  default = "postgres"
}

variable "db_password" {
  sensitive = true
  default   = "changeme"
}

variable "db_instance_class" {
  default = "db.t3.micro"
}

variable "redis_node_type" {
  default = "cache.t3.micro"
}

variable "ecs_task_cpu" {
  default = "256"
}

variable "ecs_task_memory" {
  default = "512"
}

variable "ecs_desired_count" {
  default = 2
}

variable "ecs_max_capacity" {
  default = 4
}

variable "docker_image_backend" {
  # Your Docker Hub image: username/nepc-backend:latest
}

variable "jwt_secret" {
  sensitive = true
}
```

### 5. Deploy

```bash
cd aws-deploy

# Initialize Terraform
terraform init

# Plan deployment
terraform plan -var-file=terraform.tfvars

# Apply
terraform apply -var-file=terraform.tfvars

# Get outputs
terraform output
```

## Option 2: Manual AWS Deployment

### 1. Create EC2 Instance

```bash
# Launch t3.micro EC2 (Ubuntu 22.04)
# Security group: Allow 80, 443, 22 from your IP

# Connect:
ssh -i your-key.pem ubuntu@<public-ip>

# Update system
sudo apt update && sudo apt upgrade -y

# Install Docker
curl -fsSL https://get.docker.com -o get-docker.sh
sudo sh get-docker.sh
sudo usermod -aG docker ubuntu

# Install Docker Compose
sudo curl -L "https://github.com/docker/compose/releases/latest/download/docker-compose-$(uname -s)-$(uname -m)" -o /usr/local/bin/docker-compose
sudo chmod +x /usr/local/bin/docker-compose

# Install Nginx
sudo apt install -y nginx
sudo systemctl enable nginx
```

### 2. Set up RDS

```bash
# AWS Console -> RDS -> Create Database
# Engine: PostgreSQL 15
# Instance: db.t3.micro
# Multi-AZ: Yes
# Storage: 20 GB
# Security Group: Allow 5432 from EC2 security group
```

### 3. Set up ElastiCache

```bash
# AWS Console -> ElastiCache -> Create cluster
# Engine: Redis 7
# Node type: cache.t3.micro
# Security Group: Allow 6379 from EC2 security group
```

### 4. Deploy App

```bash
# Clone repo
git clone <your-repo> /opt/nepc
cd /opt/nepc

# Create .env for production
cat > .env << EOF
NODE_ENV=production
PORT=4000
DATABASE_URL=postgresql://user:pass@rds-endpoint:5432/nepc
REDIS_URL=redis://redis-endpoint:6379
JWT_SECRET=your-secret-key
EOF

# Build and run with Docker Compose
docker-compose -f docker-compose.yml up -d

# Set up Nginx reverse proxy
sudo tee /etc/nginx/sites-available/nepc > /dev/null << EOF
server {
    listen 80;
    server_name yourdomain.com;

    location / {
        proxy_pass http://localhost:4000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade \$http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host \$host;
        proxy_cache_bypass \$http_upgrade;
    }
}
EOF

sudo ln -s /etc/nginx/sites-available/nepc /etc/nginx/sites-enabled/
sudo nginx -t
sudo systemctl restart nginx

# Add SSL with Let's Encrypt
sudo apt install -y certbot python3-certbot-nginx
sudo certbot --nginx -d yourdomain.com
```

### 5. Set up CI/CD (Optional)

```bash
# Create deployment user
sudo useradd -m deploy
sudo usermod -aG docker deploy

# Set up SSH key for GitHub Actions
sudo -u deploy ssh-keygen -t ed25519 -N "" -f ~/.ssh/id_ed25519

# Add public key to GitHub repo deploy keys

# Create systemd service for auto-restart
sudo tee /etc/systemd/system/nepc-app.service > /dev/null << EOF
[Unit]
Description=NepC App
After=docker.service
Requires=docker.service

[Service]
Type=simple
WorkingDirectory=/opt/nepc
User=deploy
ExecStart=/usr/bin/docker-compose up
ExecStop=/usr/bin/docker-compose down
Restart=always

[Install]
WantedBy=multi-user.target
EOF

sudo systemctl daemon-reload
sudo systemctl enable nepc-app
sudo systemctl start nepc-app
```

## Option 3: Vercel + Separate Backend

### Frontend (Vercel)

```bash
cd frontend

# Connect to Vercel
npm install -g vercel
vercel login

# Deploy
vercel
```

### Backend (AWS / Heroku / DigitalOcean)

Use Option 1 or 2 for backend deployment.

## Monitoring & Maintenance

### CloudWatch Monitoring

```bash
# View logs
aws logs tail /ecs/nepc-backend --follow

# Create alarm
aws cloudwatch put-metric-alarm \
  --alarm-name nepc-cpu-high \
  --alarm-description "Alert when CPU > 80%" \
  --metric-name CPUUtilization \
  --namespace AWS/ECS \
  --statistic Average \
  --period 300 \
  --threshold 80 \
  --comparison-operator GreaterThanThreshold
```

### Database Backup

```bash
# Create manual snapshot
aws rds create-db-snapshot \
  --db-instance-identifier nepc-db \
  --db-snapshot-identifier nepc-backup-$(date +%s)

# Enable automated backups (already enabled in Terraform)
```

### SSL Certificate

```bash
# Auto-renew with cron
0 0 1 * * certbot renew --quiet
```

## Cost Estimation (Monthly)

| Resource | Cost |
|----------|------|
| EC2 (t3.micro) | $7.59 |
| RDS (t3.micro) | $27 |
| ElastiCache (t3.micro) | $15 |
| ALB | $16.20 |
| Data Transfer | $0-50 |
| **Total** | **~$65-100** |

## Post-Deployment

1. Update domain DNS to ALB/EC2 IP
2. Configure SSL certificate (via Terraform or Let's Encrypt)
3. Set up CloudWatch alerts
4. Enable RDS automated backups
5. Configure Log retention policies
6. Set up payment gateway sandbox credentials
7. Test end-to-end flow

## Troubleshooting

### Application won't start
```bash
# Check logs
docker-compose logs -f backend

# Check health
curl http://localhost:4000/api/health
```

### Database connection error
```bash
# Verify security group allows EC2 → RDS
# Check DATABASE_URL in .env
# Verify RDS is running and accessible
```

### High CPU usage
```bash
# Scale ECS tasks
aws ecs update-service --cluster nepc-cluster --service nepc-service --desired-count 4
```

## Next Steps

1. **CI/CD**: Set up GitHub Actions for auto-deployment
2. **CDN**: Use CloudFront for static asset distribution
3. **WAF**: Enable AWS WAF for DDoS protection
4. **Monitoring**: Set up DataDog/New Relic for APM
5. **Backup**: Implement automated database backups to S3
